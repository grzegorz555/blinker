// The (i) in the top bar of Liczenie (Counting): a dialog that says what Blinker is for (the author, 2026-11-28).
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
    // The circle is 36 px; Material's touch target around it is 48 px (the project asks 44, SC 2.5.8 asks 24).
    const target = (await open.locator('.mat-mdc-button-touch-target').boundingBox())!;
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);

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

  test('at 360 × 640 the (i) sits inside the question card, clear of the prompt, and nothing overflows', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');
    const open = page.getByRole('button', { name: 'O Blinkerze' });
    await expect(open).toBeVisible();
    const box = (await open.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    const card = (await page.locator('.count-question').boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(card.y - 1);
    expect(box.y + box.height).toBeLessThanOrEqual(card.y + card.height + 1);
    const prompt = (await page.getByTestId('question').boundingBox())!;
    expect(prompt.x + prompt.width).toBeLessThanOrEqual(box.x);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await open.click();
    await page.getByRole('dialog').getByRole('button', { name: 'Zamknij' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
