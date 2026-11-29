// Every enabled control shows the pointer for a mouse (the author, 2026-11-29): Material components set it
// themselves, our own buttons get it from the global rule in styles.css (Tailwind 4 gives buttons the arrow).
import { expect, test } from './support/test';

const ROUTES = ['/', '/sentences', '/boards', '/settings', '/calibration', '/diagnostics'];

const CONTROLS =
  'button, a[href], [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [role="tab"], summary, select';

test.describe('pointer cursor', () => {
  test.beforeEach(({ browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'a mouse pointer is a desktop matter');
  });

  for (const route of ROUTES) {
    test(`every enabled control on ${route} shows the pointer`, async ({ page }) => {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const arrows = await page.evaluate((selector) => {
        const visible = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        };
        // The language in use keeps the arrow on purpose: pressing it changes nothing.
        const skipped = (el: Element) =>
          el.matches(':disabled') ||
          el.matches('button[lang][aria-pressed="true"]') ||
          el.getAttribute('aria-disabled') === 'true' ||
          el.closest('[inert]') !== null;
        return [...document.querySelectorAll(selector)]
          .filter((el) => visible(el) && !skipped(el))
          .filter((el) => getComputedStyle(el).cursor !== 'pointer')
          .map(
            (el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 40)}"`,
          );
      }, CONTROLS);
      expect(arrows, 'controls without the pointer').toEqual([]);
    });
  }
});
