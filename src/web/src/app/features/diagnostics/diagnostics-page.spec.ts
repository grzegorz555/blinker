import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { translocoTesting } from '../../../testing/transloco';
import type { FaceFrame } from '../../core/vision/face-frame';
import { FaceTrackerService, type TrackerStatus } from '../../core/vision/face-tracker.service';
import { frameStats } from '../../core/vision/frame-stats';
import { record, closed, squeezed } from '../../core/signals/synthetic';
import { DiagnosticsPage } from './diagnostics-page';
import { ToastService } from '../../shared/toast/toast';

/** A tracker the test drives by hand (no camera, no worker). */
function fakeTracker() {
  return {
    status: signal<TrackerStatus>('idle'),
    error: signal<string | null>(null),
    errorDetail: signal<string | null>(null),
    delegate: signal<'GPU' | 'CPU' | null>(null),
    frame: signal<FaceFrame | null>(null),
    resumes: signal(0),
    stats: signal(frameStats([])),
    blocked: signal<readonly string[]>([]),
    start: vi.fn(async () => undefined),
    stop: vi.fn(),
    release: vi.fn(),
    reopen: vi.fn(),
  };
}

describe('DiagnosticsPage (spec 010, R4)', () => {
  afterEach(() => TestBed.resetTestingModule());

  async function render() {
    const tracker = fakeTracker();
    const show = vi.fn();
    await TestBed.configureTestingModule({
      imports: [DiagnosticsPage, translocoTesting()],
      providers: [{ provide: ToastService, useValue: { show } }],
    })
      .overrideComponent(DiagnosticsPage, {
        set: { providers: [{ provide: FaceTrackerService, useValue: tracker }] },
      })
      .compileComponents();
    const fixture = TestBed.createComponent(DiagnosticsPage);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const text = (id: string) => root.querySelector(`[data-testid="${id}"]`)?.textContent?.trim();
    const button = (name: string) =>
      [...root.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
    return { fixture, root, tracker, text, button, show };
  }

  it('keeps its own grid: the camera bar first, then Kamera (Camera) and Odczyty (Readings) (spec 020, R5)', async () => {
    const { root } = await render();
    // Not the shared .page columns: the sticky bar stays an ordinary grid item.
    expect(root.classList).not.toContain('page');
    const children = [...root.children];
    expect(children[0]?.getAttribute('data-testid')).toBe('camera-bar');
    expect(children.slice(1).map((c) => c.getAttribute('aria-labelledby'))).toEqual([
      'diag-camera',
      'diag-values',
    ]);
  });

  it('starts with the camera off and turns it on only on the button', async () => {
    const { tracker, text, button, root } = await render();
    expect(text('tracker-status')).toBe('The camera is off.');
    expect(tracker.start).not.toHaveBeenCalled();
    button('Turn on the camera')!.click();
    expect(tracker.start).toHaveBeenCalledWith(root.querySelector('video'));
  });

  it('shows the live values: face, rate, analysis time, engine, eye meters and head angles', async () => {
    const { fixture, tracker, text, root } = await render();
    tracker.status.set('running');
    tracker.delegate.set('GPU');
    tracker.stats.set({ fps: 29.97, medianMs: 11.24, p95Ms: 18.5, frames: 60 });
    tracker.frame.set({
      timestamp: 0,
      inferenceMs: 11,
      face: true,
      eyes: { eyeBlinkLeft: 0.9 },
      head: { yaw: 12.4, pitch: -3.6, roll: 0 },
    });
    await fixture.whenStable();
    expect(text('tracker-status')).toBe('Running. Analysis: GPU.');
    expect(text('face')).toBe('yes');
    expect(text('fps')).toBe('30.0');
    expect(text('analysis')).toBe('median 11.2 ms, p95 18.5 ms');
    const meter = root.querySelector('meter') as HTMLMeterElement;
    expect(meter.value).toBeCloseTo(0.9);
    expect(text('head')).toContain('12°');
    expect(text('head')).toContain('-4°');
    // Also from his neutral (spec 015, R10); the defaults have neutral 0.
    expect(text('head')).toContain('(12° from neutral)');
  });

  it('runs the detector on the frames and lists his signals, newest first (spec 011, R3)', async () => {
    const { fixture, tracker, text, root } = await render();
    expect(text('signals')).toBe('None yet.');
    expect(text('profile-kind')).toContain('By the default settings');
    // A long blink, then a look at his hand (the head turned to his left by the default sign, and back).
    const frames = [
      ...record(1500, { eyes: closed(200, 1000) }),
      ...record(1200, { yaw: (t) => (t > 200 && t < 700 ? -50 : 0) }, 1600),
    ];
    for (const frame of frames) {
      tracker.frame.set(frame);
      await fixture.whenStable();
    }
    const items = [...root.querySelectorAll('[data-testid="signals"] li')].map((li) =>
      li.textContent?.split(/\s\d/)[0].trim(),
    );
    expect(items).toEqual(['Look at the hand (+5)', 'Strong blink (+1)']);
  });

  it('says why the last closure of his eyes was or was not a blink, with the thresholds', async () => {
    const { fixture, tracker, text, button, show } = await render();
    expect(text('last-closure')).toBe('None yet.');
    expect(text('blink-profile')).toContain('0.5');
    const feed = async (frames: FaceFrame[]) => {
      for (const frame of frames) {
        tracker.frame.set(frame);
        await fixture.whenStable();
      }
    };
    await feed(record(1000, { eyes: squeezed(300, 550, 0.3) }));
    expect(text('last-closure')).toContain('too weak and too short');
    expect(text('last-closure')).toContain('lids 0.30');
    await feed(record(1000, { eyes: squeezed(300, 550) }, 2000));
    expect(text('last-closure')).toContain('counted as a blink');
    // "Kopiuj wyniki" (Copy the results) carries the thresholds and the closures, newest first.
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    tracker.stats.set({ ...tracker.stats(), frames: 10 });
    await fixture.whenStable();
    button('Copy the results')!.click();
    await fixture.whenStable();
    const copied = (writeText.mock.calls[0] as unknown as [string])[0];
    expect(copied).toContain('"blink":{"threshold":0.5');
    // Spec 018: the copy is confirmed in a toast.
    expect(show).toHaveBeenCalledWith('toast.copied');
    expect(copied).toMatch(
      /\n {2}\d+, 0\.90, 0\.80, 0\.00, 0\.00, 0\.05, blink\n {2}\d+, 0\.90, 0\.30, 0\.00, 0\.00, 0\.05, weak\n/,
    );
  });

  it('says why the last movement of the head was or was not a look at his hand, with the hand rule', async () => {
    const { fixture, tracker, text, button } = await render();
    expect(text('last-move')).toBe('None yet.');
    expect(text('hand-profile')).toContain(
      "turns 25° to the person's left (turn sign -1, tilt 0°)",
    );
    const yaw = (t: number) => (t >= 200 && t < 700 ? -50 : 0);
    const pitch = (t: number) => (t >= 200 && t < 700 ? 9 : 0);
    for (const frame of record(1500, { yaw, pitch })) {
      tracker.frame.set(frame);
      await fixture.whenStable();
    }
    expect(text('last-move')).toContain('turn -50°, tilt 9°');
    expect(text('last-move')).toContain('counted as a look at the hand');
    // "Kopiuj wyniki" (Copy the results) carries the movements with signed angles.
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    tracker.stats.set({ ...tracker.stats(), frames: 10 });
    await fixture.whenStable();
    button('Copy the results')!.click();
    await fixture.whenStable();
    const copied = (writeText.mock.calls[0] as unknown as [string])[0];
    expect(copied).toMatch(/\n {2}\d+, -50\.0, 9\.0, HAND, hand\n/);
    // The whole profile, whether it is calibrated, and his sides in words (spec 015, R10).    expect(copied).toContain('Profile: defaults (not calibrated)');    expect(copied).toContain('"hand":{"amplitude":25,"direction":-1');    expect(copied).toContain('"neutral":{"yaw":0,"pitch":0}');    expect(copied).toContain('Sides: his left hand = yaw -1, his right hand = yaw +1');
  });

  it('says why the camera stopped, in text', async () => {
    const { fixture, tracker, text } = await render();
    tracker.status.set('error');
    tracker.error.set('denied');
    await fixture.whenStable();
    expect(text('tracker-status')).toContain('No permission for the camera');
  });

  it('a return from the background restarts the measurement like the button does (spec 014, R7)', async () => {
    const { fixture, tracker, text } = await render();
    tracker.status.set('running');
    for (const frame of record(1500, { eyes: closed(200, 1000) })) {
      tracker.frame.set(frame);
      await fixture.whenStable();
    }
    expect(text('signals')).not.toBe('None yet.');
    expect(text('last-closure')).not.toBe('None yet.');
    tracker.frame.set(null);
    tracker.resumes.set(1);
    await fixture.whenStable();
    expect(text('signals')).toBe('None yet.');
    expect(text('last-closure')).toBe('None yet.');
    expect(tracker.start).not.toHaveBeenCalled();
  });

  it('turns the camera off when the page goes', async () => {
    const { fixture, tracker } = await render();
    fixture.destroy();
    expect(tracker.stop).toHaveBeenCalled();
  });

  describe('the camera bar (spec 014, R12)', () => {
    it('holds the camera button and the status in one sticky bar, ahead of the page content', async () => {
      const { root, tracker, fixture } = await render();
      const bar = root.querySelector('[data-testid="camera-bar"]')!;
      expect(bar.querySelector('button')?.textContent?.trim()).toBe('Turn on the camera');
      expect(bar.querySelector('[data-testid="tracker-status"]')).not.toBeNull();
      expect(root.firstElementChild).toBe(bar);
      tracker.status.set('running');
      await fixture.whenStable();
      expect(bar.querySelector('button')?.textContent?.trim()).toBe('Turn off the camera');
    });

    it('has the sticky position and keeps a scroll margin for the controls under it', async () => {
      const { root } = await render();
      const bar = root.querySelector('[data-testid="camera-bar"]')!;
      expect(getComputedStyle(bar).position).toBe('sticky');
      expect(
        parseFloat(getComputedStyle(bar.querySelector('button')!).scrollMarginTop),
      ).toBeGreaterThan(0);
    });

    it('off releases the camera and keeps the worker; on measures again from the start', async () => {
      const { tracker, button, fixture, text } = await render();
      tracker.status.set('running');
      await fixture.whenStable();
      button('Turn off the camera')!.click();
      expect(tracker.release).toHaveBeenCalledTimes(1);
      expect(tracker.stop).not.toHaveBeenCalled();
      tracker.status.set('idle');
      await fixture.whenStable();
      expect(text('tracker-status')).toBe('The camera is off.');
      button('Turn on the camera')!.click();
      expect(tracker.start).toHaveBeenCalledTimes(1);
    });

    it('no face signal changes the camera (R13)', async () => {
      const { tracker, fixture } = await render();
      tracker.status.set('running');
      for (const frame of record(2000, { eyes: closed(300, 1100) })) {
        tracker.frame.set(frame);
        await fixture.whenStable();
      }
      expect(tracker.release).not.toHaveBeenCalled();
      expect(tracker.start).not.toHaveBeenCalled();
    });
  });
});
