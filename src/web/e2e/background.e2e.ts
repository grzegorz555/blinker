// Spec 021: a calm background. A soft glow on every page except Liczenie (Counting), the eye from 1600×1000, nothing in
// a Windows contrast theme. The background is CSS, so the checks read the computed styles of the shell.
import type { Page } from '@playwright/test';
import { expect, test } from './support/test';
import { expectNoA11yViolations } from './support/a11y';

test.use({ locale: 'pl-PL' });

interface Layers {
  glow: boolean;
  eye: boolean;
  topBar: string;
}

function layers(page: Page): Promise<Layers> {
  return page.evaluate(() => {
    const shell = document.querySelector('.shell')!;
    const before = getComputedStyle(shell, '::before');
    return {
      glow: getComputedStyle(shell).backgroundImage.includes('radial-gradient'),
      eye: before.content !== 'none' && before.maskImage.startsWith('url('),
      topBar: getComputedStyle(document.querySelector('.shell-top')!).backgroundColor,
    };
  });
}

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

test.describe('Tło (Background), spec 021', () => {
  test.beforeEach(({ browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'fixed viewports, one engine is enough');
  });

  test('1920×1080: the glow and the eye on every page but Liczenie (Counting) (R1, R3)', async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const route of ['/settings', '/boards', '/sentences', '/about', '/diagnostics']) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      expect(await layers(page), route).toEqual({ glow: true, eye: true, topBar: TRANSPARENT });
    }
    await page.goto('/settings');
    await page.screenshot({ path: testInfo.outputPath('1920-settings.png') });
  });

  test('a still background: main scrolls, the shell does not (R2)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/settings');
    const main = page.locator('main');
    await expect(main).toBeVisible();
    await main.evaluate((el) => (el.scrollTop = 400));
    expect(await main.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    const shell = (await page.locator('.shell').boundingBox())!;
    expect(shell.y).toBe(0);
    expect(await page.evaluate(() => document.scrollingElement!.scrollTop)).toBe(0);
  });

  for (const size of [
    { width: 1600, height: 900 },
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    test(`${size.width}×${size.height}: only the glow, no eye (R3)`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/settings');
      await expect(page.locator('main')).toBeVisible();
      expect(await layers(page)).toEqual({ glow: true, eye: false, topBar: TRANSPARENT });
    });
  }

  test('Liczenie (Counting) stays plain at 1920×1080 (R4)', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Liczenie' })).toBeVisible();
    const counting = await layers(page);
    expect(counting.glow).toBe(false);
    expect(counting.eye).toBe(false);
    expect(counting.topBar).not.toBe(TRANSPARENT);
  });

  test('a Windows contrast theme gets the plain page (R7)', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/settings');
    await expect(page.locator('main')).toBeVisible();
    const forced = await layers(page);
    expect(forced.glow).toBe(false);
    expect(forced.eye).toBe(false);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    for (const size of [
      { width: 1920, height: 1080 },
      { width: 390, height: 844 },
    ]) {
      test(`axe passes on the glow, ${colorScheme}, ${size.width}×${size.height}`, async ({
        page,
      }, testInfo) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize(size);
        for (const route of ['/settings', '/boards']) {
          await page.goto(route);
          await expect(page.locator('main')).toBeVisible();
          await expectNoA11yViolations(page);
          await page.screenshot({
            path: testInfo.outputPath(`${size.width}${route.replace('/', '-')}-${colorScheme}.png`),
          });
        }
      });
    }
  }
});
