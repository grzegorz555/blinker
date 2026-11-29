// The top bar actions of Liczenie (Counting): the chip, "Kamera" (Camera) and "Pauza" (Pause) as one component.
import { TestBed } from '@angular/core/testing';
import { translocoTesting } from '../../../testing/transloco';
import { CountingBar } from './counting-bar';

describe('CountingBar', () => {
  async function render(cameraOn: boolean, paused = false) {
    await TestBed.configureTestingModule({
      imports: [CountingBar, translocoTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(CountingBar);
    fixture.componentRef.setInput('cameraOn', cameraOn);
    fixture.componentRef.setInput('cameraOff', false);
    fixture.componentRef.setInput('statusKey', 'counting.camera.face');
    fixture.componentRef.setInput('paused', paused);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  it('without the camera shows only "Pause"', async () => {
    const { root } = await render(false);
    expect(root.querySelector('app-camera-chip')).toBeNull();
    expect(root.querySelector('[data-testid="camera-toggle"]')).toBeNull();
    expect([...root.querySelectorAll('button')].map((b) => b.textContent?.trim())).toEqual([
      'Pause',
    ]);
  });

  it('with the camera: chip, "Camera", "Pause"; the buttons tell the page and show their state', async () => {
    const { fixture, root } = await render(true, true);
    const camera = vi.fn();
    const pause = vi.fn();
    fixture.componentInstance.toggleCamera.subscribe(camera);
    fixture.componentInstance.togglePause.subscribe(pause);
    expect([...root.children].map((c) => c.tagName)).toEqual([
      'APP-CAMERA-CHIP',
      'BUTTON',
      'BUTTON',
    ]);
    const [cam, resume] = [...root.querySelectorAll('button')];
    expect(cam!.getAttribute('aria-pressed')).toBe('true');
    expect(resume!.getAttribute('aria-pressed')).toBe('true');
    expect(resume!.textContent).toContain('Resume');
    cam!.click();
    resume!.click();
    expect(camera).toHaveBeenCalledTimes(1);
    expect(pause).toHaveBeenCalledTimes(1);
  });
});
