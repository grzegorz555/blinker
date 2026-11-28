// Spec 007, T5: his signals as buttons (R6), the speech status (R7) and the screen wake lock (R8).
import { expect, test, type Page } from './support/test';
import { expectNoA11yViolations } from './support/a11y';
import { fakeSpeech, spoken } from './support/speech';

test.use({ locale: 'pl-PL' });

const signal = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Sygnały', exact: true }).getByRole('button', { name });
const question = (page: Page) => page.getByTestId('question');
const sentence = (page: Page) => page.getByTestId('sentence');

/** Both spec 009 switches on (the nod confirmation, the spoken questions and notices): specs 006–008 as they were. */
async function asBefore(page: Page): Promise<void> {
  await page.addInitScript(() =>
    localStorage.setItem(
      'blinker.settings.v1',
      JSON.stringify({ speakPrompts: true, confirmByNod: true }),
    ),
  );
  await page.reload();
  await expect(page.getByRole('table')).toBeVisible();
}

test.describe('Liczenie (Counting) with the signal buttons', () => {
  test.beforeEach(async ({ page }) => {
    await fakeSpeech(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Liczenie' })).toBeVisible();
  });

  test('five signal buttons whose names contain their visible labels (SC 2.5.3)', async ({
    page,
  }) => {
    const panel = page.getByRole('region', { name: 'Sygnały', exact: true });
    await expect(panel.getByRole('button')).toHaveCount(5);
    for (const name of [
      'Mrugnięcie +1',
      'Ręka +5',
      'Skinienie: tak',
      'Kręcenie głową: nie',
      'Głowa w prawo: koniec',
    ]) {
      await expect(panel.getByRole('button', { name })).toBeVisible();
    }
  });

  test('the letter by ear (spec 009): hand + 2 blinks, a pause, 3 blinks, a pause: W is added and only W is said; blinking again is the next letter, a shake undoes it', async ({
    page,
  }) => {
    test.slow();
    await signal(page, 'Ręka +5').click();
    await signal(page, 'Mrugnięcie +1').click();
    await signal(page, 'Mrugnięcie +1').click();
    await expect(question(page)).toHaveText('Kolumna 7. Podaj wiersz', { timeout: 5000 });
    for (let i = 0; i < 3; i++) await signal(page, 'Mrugnięcie +1').click();
    await expect(sentence(page)).toHaveText('W', { timeout: 5000 });
    await expect.poll(() => spoken(page)).toEqual(['W']);
    await expectNoA11yViolations(page);

    await signal(page, 'Kręcenie głową: nie').click();
    await expect(sentence(page)).toHaveText('');
    await signal(page, 'Mrugnięcie +1').click();
    await expect(question(page)).toHaveText('Kolumna 1. Podaj wiersz', { timeout: 5000 });
    await signal(page, 'Mrugnięcie +1').click();
    await expect(sentence(page)).toHaveText('A', { timeout: 5000 });
    expect(await spoken(page)).toEqual(['W', 'A']);

    // Reading aloud asks first (shown, not said), and reads on a nod.
    await signal(page, 'Głowa w prawo: koniec').click();
    await expect(question(page)).toHaveText('Przeczytać na głos?');
    await signal(page, 'Skinienie: tak').click();
    await expect.poll(() => spoken(page)).toEqual(['W', 'A', 'A']);
  });

  test('with the nod confirmation on (spec 006): hand + 2 blinks, "Kolumna 7?" (Column 7?), yes, 3 blinks, "Wiersz 3?" (Row 3?), yes: W; finish, yes: read aloud', async ({
    page,
  }) => {
    await asBefore(page);
    // Two pauses before a question and two axe scans: slow on WebKit when the whole suite runs in parallel.
    test.slow();
    await signal(page, 'Ręka +5').click();
    await signal(page, 'Mrugnięcie +1').click();
    await signal(page, 'Mrugnięcie +1').click();
    await expect(page.getByTestId('tally')).toContainText('= 7');
    // The pointer: column 7, with aria-current (never color alone).
    await expect(page.getByRole('columnheader', { name: '7' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(question(page)).toHaveText('Kolumna 7?', { timeout: 5000 });
    await expectNoA11yViolations(page);

    await signal(page, 'Skinienie: tak').click();
    await expect(question(page)).toHaveText('Kolumna 7. Podaj wiersz');
    for (let i = 0; i < 3; i++) await signal(page, 'Mrugnięcie +1').click();
    await expect(question(page)).toHaveText('Wiersz 3?', { timeout: 5000 });
    await expect(page.getByRole('cell', { name: 'W' })).toHaveAttribute('aria-current', 'true');
    await signal(page, 'Skinienie: tak').click();
    await expect(sentence(page)).toHaveText('W');
    await expect(page.getByTestId('announcer')).toHaveText('Dodano W');

    await signal(page, 'Głowa w prawo: koniec').click();
    await expect(question(page)).toHaveText('Przeczytać na głos?');
    expect(await spoken(page)).not.toContain('W ');
    await signal(page, 'Skinienie: tak').click();
    await expect(question(page)).toHaveText('Czytam na głos');
    // While reading, Przeczytaj (Read aloud) turns into Zatrzymaj (Stop).
    await expect(page.getByRole('button', { name: 'Przeczytaj' })).toHaveCount(0);
    await expect.poll(() => spoken(page)).toContain('W');
    await expectNoA11yViolations(page);

    await page.getByRole('button', { name: 'Zatrzymaj' }).click();
    await expect(page.getByRole('button', { name: 'Przeczytaj' })).toBeVisible();
    await expect(sentence(page)).toHaveText('W');
  });

  test('a nod without a number adds a space after a word (author, 2026-11-13)', async ({
    page,
  }) => {
    await page.getByRole('table').getByRole('button', { name: 'A', exact: true }).click();
    await signal(page, 'Skinienie: tak').click();
    await page.getByRole('table').getByRole('button', { name: 'B', exact: true }).click();
    await expect(sentence(page)).toHaveText('A B');
  });

  test('with the nod confirmation on, a shake rejects the number; a second shake changes nothing', async ({
    page,
  }) => {
    await asBefore(page);
    await page.getByRole('table').getByRole('button', { name: 'A', exact: true }).click();
    await signal(page, 'Mrugnięcie +1').click();
    await expect(question(page)).toHaveText('Kolumna 1?', { timeout: 5000 });
    await signal(page, 'Kręcenie głową: nie').click();
    await expect(page.getByTestId('notice')).toHaveText('Nie, to nie 1. Jeszcze raz');
    await signal(page, 'Kręcenie głową: nie').click();
    await expect(sentence(page)).toHaveText('A');
  });

  test('the keys do nothing while the keyboard mapping is off (the default, SC 2.1.4)', async ({
    page,
  }) => {
    await page.locator('body').click({ position: { x: 1, y: 1 } });
    await page.keyboard.press('h');
    await page.keyboard.press('n');
    await expect(page.getByTestId('tally')).toHaveCount(0);
    await expect(question(page)).toHaveText('Podaj kolumnę');
  });
});

test.describe('for a listener (spec 008)', () => {
  test.beforeEach(async ({ page }) => {
    await fakeSpeech(page);
    await page.goto('/');
    await expect(page.getByRole('table')).toBeVisible();
  });

  const endSpeech = (page: Page) =>
    page.evaluate(() => (window as unknown as { __endSpeech: () => void }).__endSpeech());

  test('after reading aloud Blinker asks "Nowe zdanie?" (New sentence?): yes clears, a shake brings it back', async ({
    page,
  }) => {
    await asBefore(page);
    test.slow();
    await page.getByRole('table').getByRole('button', { name: 'A', exact: true }).click();
    await endSpeech(page);
    await signal(page, 'Głowa w prawo: koniec').click();
    await signal(page, 'Skinienie: tak').click();
    await expect.poll(() => spoken(page)).toContain('A');
    await endSpeech(page); // the reading ends
    await expect(question(page)).toHaveText('Nowe zdanie?');
    await expect.poll(() => spoken(page)).toContain('Nowe zdanie?');
    await expectNoA11yViolations(page);
    await signal(page, 'Skinienie: tak').click();
    await expect(sentence(page)).toHaveText('');
    await signal(page, 'Kręcenie głową: nie').click();
    await expect(sentence(page)).toHaveText('A');
    await expect.poll(() => spoken(page)).toContain('Cofnięto A');
  });

  test('with the spoken notices on, a space says the word just finished', async ({ page }) => {
    await asBefore(page);
    for (const l of ['T', 'A', 'K']) {
      await page.getByRole('table').getByRole('button', { name: l, exact: true }).click();
    }
    await signal(page, 'Skinienie: tak').click();
    await expect.poll(async () => (await spoken(page)).at(-1)).toBe('TAK');
  });

  test('the sentence is the biggest text, above the board; the prompt is small (R4)', async ({
    page,
  }) => {
    // Above the board on a phone held upright; in landscape the pane sits beside the board.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.getByRole('table').getByRole('button', { name: 'A', exact: true }).click();
    const size = (testId: string) =>
      page.getByTestId(testId).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await size('sentence')).toBeGreaterThanOrEqual(2 * (await size('question')));
    const sentenceBox = (await page.getByTestId('sentence').boundingBox())!;
    const boardBox = (await page.getByRole('table').boundingBox())!;
    expect(sentenceBox.y).toBeLessThan(boardBox.y);
  });
});

test.describe('speech status', () => {
  test('with no on-device Polish voice, the screen says so in text and nothing is spoken (R7)', async ({
    page,
  }) => {
    await fakeSpeech(page, []);
    await page.goto('/');
    await page.getByRole('table').getByRole('button', { name: 'A', exact: true }).click();
    await page.getByRole('button', { name: 'Przeczytaj' }).click();
    await expect(page.getByTestId('voice-status')).toHaveText('Brak polskiego głosu na urządzeniu');
    expect(await spoken(page)).toEqual([]);
    await expectNoA11yViolations(page);
  });

  test('a network voice is never used (no data leaves the device)', async ({ page }) => {
    await fakeSpeech(page, [{ lang: 'pl-PL', localService: false, default: true, name: 'Cloud' }]);
    await page.goto('/');
    await page.getByRole('table').getByRole('button', { name: 'A', exact: true }).click();
    await page.getByRole('button', { name: 'Przeczytaj' }).click();
    await expect(page.getByTestId('voice-status')).toHaveText('Brak polskiego głosu na urządzeniu');
    expect(await spoken(page)).toEqual([]);
  });
});

test.describe('screen wake lock (R8)', () => {
  test('is taken on Liczenie (Counting) and released when leaving it', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __locks: string[] };
      w.__locks = [];
      Object.defineProperty(navigator, 'wakeLock', {
        configurable: true,
        value: {
          request: async () => {
            w.__locks.push('taken');
            return { release: async () => void w.__locks.push('released') };
          },
        },
      });
    });
    const locks = () => page.evaluate(() => (window as unknown as { __locks: string[] }).__locks);
    await page.goto('/');
    await expect.poll(locks).toContain('taken');
    await page.getByRole('link', { name: 'Ustawienia' }).click();
    // Released when leaving (the browser may also have taken it again on a visibility change: count is not the point).
    await expect.poll(async () => (await locks()).at(-1), { timeout: 10_000 }).toBe('released');
  });
});
