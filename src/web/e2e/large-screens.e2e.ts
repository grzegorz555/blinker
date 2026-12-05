// Spec 020: large screens. Below 1600 px every page is one column of at most 40rem (R1); from 1600 px the cards flow in
// up to 3 columns (R2-R4), Diagnostyka (Diagnostics) puts Kamera (Camera) beside Odczyty (Readings) under a sticky bar
// (R5), and Kalibracja (Calibration) shows a larger preview beside the step (R6). Fixed viewports, so one engine.
import { expect, test, type Page } from './support/test';
import { expectNoA11yViolations } from './support/a11y';

test.use({ locale: 'pl-PL' });

const CARD_PAGES = ['/settings', '/boards', '/sentences'];
const ALL_PAGES = [...CARD_PAGES, '/diagnostics', '/calibration'];
const VERDANA = 'html, button, input { font-family: Verdana, sans-serif !important; }';

/** The page component: the element after the router outlet in main. */
const pageHost = (page: Page) => page.locator('main > :not(router-outlet)').first();

async function open(page: Page, route: string, wideFont: boolean): Promise<void> {
  await page.goto(route);
  await expect(pageHost(page)).toBeVisible();
  // Verdana is wider than Segoe UI and DejaVu Sans; where it is missing, this is the plain check
  // (docs/knowledge/layout-fits-with-a-wider-font.md).
  if (wideFont) await page.addStyleTag({ content: VERDANA });
}

async function noHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const main = document.querySelector('main')!;
    return {
      main: main.scrollWidth - main.clientWidth,
      page: document.documentElement.scrollWidth - innerWidth,
    };
  });
  expect(overflow.main).toBeLessThanOrEqual(0);
  expect(overflow.page).toBeLessThanOrEqual(0);
}

interface Card {
  left: number;
  right: number;
  /** More than one box means the card was split between columns. */
  fragments: number;
}

function cardsOf(
  page: Page,
): Promise<{ page: { left: number; width: number }; cards: Card[]; spans: number[] }> {
  return page.evaluate(() => {
    const host = document.querySelector('main > :not(router-outlet)')!;
    const box = host.getBoundingClientRect();
    const visible = [...host.children].filter((el) => el.getBoundingClientRect().height > 0);
    return {
      page: { left: box.left, width: box.width },
      cards: visible
        .filter((el) => el.tagName === 'SECTION')
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, fragments: el.getClientRects().length };
        }),
      spans: visible
        .filter((el) => el.tagName !== 'SECTION')
        .map((el) => el.getBoundingClientRect().width),
    };
  });
}

/** The names of the controls in main, in Tab order. */
async function tabOrder(page: Page): Promise<string[]> {
  await page.locator('main').focus();
  const names: string[] = [];
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const name = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || !document.querySelector('main')!.contains(el)) return null;
      const label =
        el.getAttribute('aria-label') ?? (el as HTMLInputElement).labels?.[0]?.textContent;
      return `${el.tagName}:${(label ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 60)}`;
    });
    if (name === null) break;
    names.push(name);
  }
  return names;
}

test.describe('Duże ekrany (Large screens), spec 020', () => {
  test.beforeEach(({ browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'fixed viewports, one engine is enough');
  });

  for (const wideFont of [false, true]) {
    const font = wideFont ? ', Verdana' : '';

    for (const size of [
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
    ]) {
      test(`${size.width}×${size.height}${font}: every page is one column of at most 640 px (R1)`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        for (const route of ALL_PAGES) {
          await open(page, route, wideFont);
          const width = (await pageHost(page).boundingBox())!.width;
          expect(width, route).toBeLessThanOrEqual(640);
          await noHorizontalScroll(page);
        }
      });
    }

    for (const size of [
      { width: 1920, height: 1080 },
      { width: 2560, height: 1440 },
    ]) {
      test(`${size.width}×${size.height}${font}: the cards flow in columns, none split; page messages span (R3, R4)`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        for (const route of CARD_PAGES) {
          await open(page, route, wideFont);
          const { page: host, cards, spans } = await cardsOf(page);
          expect(host.width, route).toBeGreaterThan(640);
          const columns = new Set(cards.map((c) => Math.round(c.left)));
          expect(columns.size, `${route}: columns`).toBeGreaterThanOrEqual(2);
          expect(columns.size, `${route}: columns`).toBeLessThanOrEqual(3);
          for (const card of cards) {
            expect(card.fragments, `${route}: a card split between columns`).toBe(1);
            expect(card.right, `${route}: a card past the page`).toBeLessThanOrEqual(
              host.left + host.width + 1,
            );
          }
          for (const width of spans)
            expect(width, `${route}: a page message`).toBeCloseTo(host.width, 0);
          await noHorizontalScroll(page);
          await expectNoA11yViolations(page);
        }
      });

      test(`${size.width}×${size.height}${font}: Diagnostyka (Diagnostics), the two cards side by side, the bar stays at the top (R5)`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        await open(page, '/diagnostics', wideFont);
        const bar = page.getByTestId('camera-bar');
        const camera = page.locator('section.group').first();
        const readings = page.locator('section.group').nth(1);
        const [b, c, r] = await Promise.all([
          bar.boundingBox(),
          camera.boundingBox(),
          readings.boundingBox(),
        ]);
        expect(r!.x).toBeGreaterThan(c!.x + c!.width - 1);
        // Kamera (Camera) is sticky at 4.75rem under the bar, which may sit a pixel or two below its place in the flow.
        expect(Math.abs(r!.y - c!.y)).toBeLessThan(8);
        expect(b!.width).toBeGreaterThanOrEqual(c!.width + r!.width);
        await page.locator('main').evaluate((el) => (el.scrollTop = el.scrollHeight));
        const mainTop = (await page.locator('main').boundingBox())!.y;
        await expect.poll(async () => (await bar.boundingBox())!.y - mainTop).toBeLessThan(16);
        await noHorizontalScroll(page);
        await expectNoA11yViolations(page);
      });

      test(`${size.width}×${size.height}${font}: Kalibracja (Calibration), the preview beside the step, wider than 22rem (R6)`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        await open(page, '/calibration', wideFont);
        await expect(page.locator('.preview')).toBeHidden();
        await page.getByRole('button', { name: 'Dalej' }).click();
        const heading = page.getByRole('heading', { level: 2 });
        await expect(heading).toHaveText('Kamera');
        await expect(heading).toBeFocused();
        const preview = page.locator('.preview');
        await expect(preview).toBeVisible();
        const [h, p] = await Promise.all([heading.boundingBox(), preview.boundingBox()]);
        expect(p!.x).toBeGreaterThan(h!.x + 352);
        expect(p!.width).toBeGreaterThan(352);
        await noHorizontalScroll(page);
        await expectNoA11yViolations(page);
      });
    }
  }

  test('Ustawienia (Settings): the Tab order at 1920×1080 is the one at 1280×800 (SC 2.4.3)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/settings');
    await expect(pageHost(page)).toBeVisible();
    const narrow = await tabOrder(page);
    expect(narrow.length).toBeGreaterThan(10);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/settings');
    await expect(pageHost(page)).toBeVisible();
    expect(await tabOrder(page)).toEqual(narrow);
  });
});
