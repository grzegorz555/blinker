// Dialogs fade out smoothly (the author, 2026-11-29: "dziwne znikanie" (a strange vanishing)). Material removes the
// overlay when the dialog's exit animation ends; the backdrop fade must be over by then, not cut off half-way.
import { expect, test } from './support/test';

test.use({ locale: 'pl-PL' });

interface Frame {
  t: number;
  pane: boolean;
  box: number;
  backdrop: number;
}

/** Samples the dialog and its backdrop on every frame for `ms`. */
const sample = (ms: number) =>
  new Promise<Frame[]>((resolve) => {
    const out: Frame[] = [];
    const t0 = performance.now();
    const opacity = (selector: string) => {
      const el = document.querySelector(selector);
      return el ? Number(getComputedStyle(el).opacity) : 0;
    };
    const tick = () => {
      const t = performance.now() - t0;
      out.push({
        t,
        pane: document.querySelector('.cdk-overlay-pane') !== null,
        box: opacity('.mat-mdc-dialog-inner-container'),
        backdrop: opacity('.cdk-overlay-backdrop'),
      });
      if (t < ms) requestAnimationFrame(tick);
      else resolve(out);
    };
    tick();
  });

test('the confirm dialog fades out with its backdrop; nothing is cut off half-way', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'frame timing is measured on Chromium only');
  await page.goto('/');
  await page.locator('app-board-view button').first().click();
  await page.getByRole('button', { name: 'Wyczyść' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('.cdk-overlay-backdrop')).toHaveCSS('opacity', '1');

  const frames = page.evaluate(sample, 500);
  await dialog.getByRole('button', { name: 'Anuluj' }).click();
  const shown = (await frames).filter((f) => f.pane);
  const last = shown.at(-1)!;
  // The overlay went within the sampled time, and in its last frame the backdrop had already faded out.
  expect(shown.length).toBeLessThan((await frames).length);
  expect(last.backdrop).toBeLessThanOrEqual(0.1);
  // The dialog itself faded: some frames show it part-way.
  expect(shown.some((f) => f.box > 0.05 && f.box < 0.95)).toBe(true);
});

test('with reduced motion the dialog closes at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('app-board-view button').first().click();
  await page.getByRole('button', { name: 'Wyczyść' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('.cdk-overlay-backdrop')).toHaveCSS('transition-duration', '0s');
  await dialog.getByRole('button', { name: 'Anuluj' }).click();
  await expect(dialog).toHaveCount(0);
});
