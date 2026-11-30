// O Blinkerze (About Blinker): the last tab of the navigation, what Blinker is for (the author, 2026-11-30; before,
// an (i) beside the title of Liczenie (Counting) opened it in a dialog).
import { expect, test } from './support/test';
import { expectNoA11yViolations } from './support/a11y';

test.use({ locale: 'pl-PL' });

test.describe('O Blinkerze (About Blinker)', () => {
  test('the last tab opens the page; axe passes; the focus moves to its heading', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Liczenie' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'O Blinkerze' })).toHaveCount(0);
    const links = page.getByRole('navigation', { name: 'Menu główne' }).getByRole('link');
    await expect(links.last()).toHaveText('Info');
    await links.last().click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page).toHaveTitle('O Blinkerze · Blinker');
    const heading = page.getByRole('heading', { level: 1, name: 'O Blinkerze' });
    await expect(heading).toBeFocused();
    await expect(links.last()).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Jak to działa',
      'Sygnały',
      'Prywatność',
    ]);
    await expect(page.getByTestId('about-signals').getByRole('listitem')).toHaveCount(5);
    await expectNoA11yViolations(page);
  });

  for (const width of [360, 320]) {
    test(`at ${width} px the six tabs fit: no label cut, 48 px targets, pills apart`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto('/about');
      const links = page.getByRole('navigation', { name: 'Menu główne' }).getByRole('link');
      await expect(links).toHaveCount(6);
      let previousPillEnd = -Infinity;
      for (const link of await links.all()) {
        const box = (await link.boundingBox())!;
        expect(box.width, await link.textContent()).toBeGreaterThanOrEqual(48);
        expect(box.height).toBeGreaterThanOrEqual(48);
        const label = link.locator('.nav-label');
        const cut = await label.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
        expect(cut, `label cut: ${await label.textContent()}`).toBe(false);
        const pill = (await link.locator('.nav-indicator').boundingBox())!;
        expect(pill.x).toBeGreaterThanOrEqual(previousPillEnd);
        previousPillEnd = pill.x + pill.width;
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await page.screenshot({ path: testInfo.outputPath(`nav-${width}.png`) });
    });
  }

  test('a phone held sideways: the rail keeps all six tabs on the screen', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 360 });
    await page.goto('/about');
    const last = page.getByRole('navigation', { name: 'Menu główne' }).getByRole('link').last();
    const box = (await last.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(360);
    expect(box.height).toBeGreaterThanOrEqual(48);
  });
});
