// Spec 012, R4: the help dialog for a blocked camera: steps per platform, or one line when the browser asks again.
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { translocoTesting } from '../../../testing/transloco';
import type { HelpPlatform } from '../../core/vision/camera-permission';
import {
  CameraHelp,
  canRetry,
  HELP_STEPS,
  RETRY,
  STILL_BLOCKED_ID,
  type CameraHelpData,
} from './camera-help';

describe('CameraHelp', () => {
  async function open(data: CameraHelpData) {
    await TestBed.configureTestingModule({ imports: [translocoTesting()] }).compileComponents();
    const dialog = TestBed.inject(MatDialog);
    const ref = dialog.open<CameraHelp, CameraHelpData, string>(CameraHelp, { data });
    await vi.waitFor(() =>
      expect(document.querySelector('mat-dialog-container')?.getAttribute('role')).toBe('dialog'),
    );
    const el = document.querySelector<HTMLElement>('mat-dialog-container')!;
    return { ref, el, dialog };
  }

  afterEach(async () => {
    TestBed.inject(MatDialog).closeAll();
    await new Promise((r) => setTimeout(r, 300));
    document.querySelectorAll('.cdk-overlay-container').forEach((e) => e.remove());
  });

  const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
  const labels = (el: HTMLElement) => buttons(el).map((b) => b.textContent?.trim());

  it('blocked on Android: a dialog named by its title with three numbered steps and the system hint', async () => {
    const { el } = await open({ platform: 'android', permission: 'denied' });
    const title = el.querySelector('h2')!;
    expect(title.textContent?.trim()).toBe('How to turn the camera on');
    expect(el.getAttribute('aria-labelledby')).toBe(title.id);
    const steps = [...el.querySelectorAll('[data-testid="camera-help-steps"] li')];
    expect(steps).toHaveLength(3);
    expect(steps[0]!.textContent).toContain('Site settings');
    expect(el.textContent).toContain('Chrome may use the camera');
    expect(el.querySelector('[data-testid="camera-help-prompt"]')).toBeNull();
  });

  it('blocked: the browser cannot ask again, so no "Try again"; the reload hint, and "Close" with the first focus', async () => {
    const { ref, el } = await open({ platform: 'desktop', permission: 'denied' });
    expect(labels(el)).toEqual(['Close']);
    expect(buttons(el)[0]!.hasAttribute('cdkFocusInitial')).toBe(true);
    expect(el.querySelector('[data-testid="camera-help-reload"]')?.textContent?.trim()).toBe(
      'If the camera does not start by itself, reload the page. In the installed app, close Blinker and open it again.',
    );
    expect(el.textContent).not.toContain('Try again');
    const result = firstValueFrom(ref.afterClosed());
    buttons(el)[0]!.click();
    expect(await result).not.toBe(RETRY);
  });

  it('when the browser would ask again, only says to try again', async () => {
    const { el } = await open({ platform: 'ios', permission: 'prompt' });
    expect(el.querySelector('[data-testid="camera-help-prompt"]')?.textContent).toContain(
      'Try again',
    );
    expect(el.querySelector('[data-testid="camera-help-steps"]')).toBeNull();
    expect(el.querySelector('[data-testid="camera-help-reload"]')).toBeNull();
    expect(labels(el)).toEqual(['Close', 'Try again']);
  });

  it('after a failed retry: says the camera is still blocked and shows the steps, even when the browser would ask', async () => {
    const { el } = await open({ platform: 'android', permission: 'prompt', stillBlocked: true });
    const line = el.querySelector('[data-testid="camera-help-still-blocked"]')!;
    expect(line.textContent?.trim()).toBe(
      'The browser still blocks the camera and will not ask again. Change the permission with the steps below.',
    );
    expect(line.id).toBe(STILL_BLOCKED_ID);
    expect(el.querySelectorAll('[data-testid="camera-help-steps"] li')).toHaveLength(3);
    expect(el.querySelector('[data-testid="camera-help-prompt"]')).toBeNull();
    expect(el.querySelector('[data-testid="camera-help-reload"]')).not.toBeNull();
    expect(labels(el)).toEqual(['Close']);
  });

  it('without a failed retry, no still-blocked line', async () => {
    const { el } = await open({ platform: 'desktop', permission: 'denied' });
    expect(el.querySelector('[data-testid="camera-help-still-blocked"]')).toBeNull();
  });

  it('"Try again" only where it can change something: "prompt" and "unknown", never after a failed retry', () => {
    const d = (permission: CameraHelpData['permission'], stillBlocked = false) => ({
      platform: 'android' as const,
      permission,
      stillBlocked,
    });
    expect(canRetry(d('prompt'))).toBe(true);
    expect(canRetry(d('unknown'))).toBe(true);
    expect(canRetry(d('denied'))).toBe(false);
    expect(canRetry(d('granted'))).toBe(false);
    expect(canRetry(d('prompt', true))).toBe(false);
    expect(canRetry(d('unknown', true))).toBe(false);
  });

  it('unknown (Firefox): the steps, and "Try again" with the first focus closes with the retry', async () => {
    const { ref, el } = await open({ platform: 'desktop', permission: 'unknown' });
    const buttons = [...el.querySelectorAll('button')];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Close', 'Try again']);
    expect(buttons[1]!.hasAttribute('cdkFocusInitial')).toBe(true);
    const result = firstValueFrom(ref.afterClosed());
    buttons[1]!.click();
    expect(await result).toBe(RETRY);
  });

  it('has every step and hint in both languages, without pronouns', async () => {
    const files = {
      pl: (await import('../../../../public/i18n/pl.json')).default,
      en: (await import('../../../../public/i18n/en.json')).default,
    };
    for (const lang of ['pl', 'en'] as const) {
      const help = files[lang].counting.camera.help as unknown as Record<
        string,
        Record<string, string> | string
      >;
      for (const platform of ['android', 'ios', 'desktop'] satisfies HelpPlatform[]) {
        for (const step of HELP_STEPS) {
          expect(
            (help[platform] as Record<string, string>)[step],
            `${lang} ${platform} ${step}`,
          ).toBeTruthy();
        }
        expect((help['system'] as Record<string, string>)[platform]).toBeTruthy();
      }
      expect(help['stillBlocked'], lang).toBeTruthy();
      expect(help['reload'], lang).toBeTruthy();
      // No step sends to "Spróbuj ponownie" (Try again): it is not there when the steps show for a block.
      for (const platform of ['android', 'ios', 'desktop'] as const)
        expect(JSON.stringify(help[platform]), lang + ' ' + platform).not.toContain(
          help['retry'] as string,
        );
      const text = JSON.stringify(help);
      expect(text).not.toMatch(/\b(jego|jej|his|her)\b/i);
    }
  });
});
