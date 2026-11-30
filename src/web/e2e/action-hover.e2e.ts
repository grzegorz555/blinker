// The sentence actions in Liczenie (Counting) show a state layer under the mouse (the author, 2026-11-30: "Cofnij
// literę, spacja, wyczyść, przeczytaj - nie ma hoverów" (Undo letter, space, clear, read: no hovers)).
import { expect, test } from './support/test';

test.describe('sentence action hover', () => {
  test.beforeEach(({ browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'hover is a desktop matter');
  });

  test('every sentence action gets a state layer on hover, and none without it', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const actions = page.locator('.count-actions .action');
    await expect(actions).toHaveCount(4);
    for (const action of await actions.all()) {
      await page.mouse.move(0, 0);
      expect(await action.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe('none');
      await action.hover();
      await expect
        .poll(() => action.evaluate((el) => getComputedStyle(el).backgroundImage))
        .toContain('gradient');
    }
  });
});
