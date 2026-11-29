// The (i) beside the title of Liczenie (Counting): a dialog that says what Blinker is for (the author, 2026-11-28).
import { expect, test } from './support/test';
import { expectNoA11yViolations } from './support/a11y';

test.use({ locale: 'pl-PL' });

test.describe('O Blinkerze (About Blinker)', () => {
  test('the (i) opens the dialog; axe passes; Esc closes it and the focus goes back to (i)', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Liczenie' })).toBeVisible();
    const open = page.getByRole('button', { name: 'O Blinkerze' });
    await expect(open).toBeVisible();
    // The circle is 36 px; its touch target is 48 px (the project asks 44, SC 2.5.8 asks 24): a tap 22 px from the
    // centre, in each direction, still hits the (i).
    const box = (await open.boundingBox())!;
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
    for (const [dx, dy] of [
      [22, 0],
      [-22, 0],
      [0, 22],
      [0, -22],
    ]) {
      const hit = await page.evaluate(
        ([x, y]) =>
          document.elementFromPoint(x!, y!)?.closest('[data-testid="about-open"]') != null,
        [cx + dx!, cy + dy!],
      );
      expect(hit).toBe(true);
    }

    await open.click();
    const dialog = page.getByRole('dialog', { name: 'O Blinkerze' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { level: 3 })).toHaveText([
      'Jak to działa',
      'Sygnały',
      'Prywatność',
    ]);
    await expect(dialog.getByRole('listitem')).toHaveCount(5);
    await expect(dialog.getByRole('button', { name: 'Zamknij' })).toBeFocused();
    await expectNoA11yViolations(page);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
  });

  for (const width of [360, 320]) {
    test(`at ${width} px the (i) sits beside the title, clear of the bar's actions, with the camera on and off`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto('/');
      const open = page.getByRole('button', { name: 'O Blinkerze' });
      await expect(open).toBeVisible();
      const bar = page.locator('.shell-top');

      const check = async (state: string) => {
        const box = (await open.boundingBox())!;
        const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
        expect(box.x, state).toBeGreaterThanOrEqual(title.x + title.width);
        const actions = (await bar.locator('.shell-heading + div').boundingBox())!;
        expect(box.x + box.width, state).toBeLessThanOrEqual(actions.x);
        // No control in the bar is cut or pushed out; no word in the chip breaks ("Kamer a").
        for (const control of await bar.locator('.pause-btn, app-camera-chip').all()) {
          const b = (await control.boundingBox())!;
          expect(b.height, state).toBeLessThanOrEqual(48);
          expect(b.x + b.width, state).toBeLessThanOrEqual(width);
          const cut = await control.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
          expect(cut, `${state}: ${await control.textContent()}`).toBe(false);
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        expect(overflow, state).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: testInfo.outputPath(`bar-${width}-${state}.png`),
          clip: { x: 0, y: 0, width, height: 120 },
        });
      };

      await check('camera-on');
      // "Kamera wyłączona" (Camera off) is the chip's longest text.
      await page.getByTestId('camera-toggle').click();
      await check('camera-off');
    });
  }
});
