// Every enabled control shows a hover and a pressed state for a mouse (the author, 2026-11-30: "przejrzyj wszystkie
// buttony i klikalne elementy, powinny być hovery" (review every button and clickable element, they should have
// hovers)). An M3 state layer or a fill change counts: https://m3.material.io/foundations/interaction/states/state-layers
// The check compares the computed look of the control, its descendants, its parent and their ::before/::after with
// the mouse away, on it, and pressed on it (released away, so nothing is activated).
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './support/test';
import { toast } from './support/toast';

const ROUTES = ['/', '/sentences', '/boards', '/settings', '/calibration', '/diagnostics'];

const CONTROLS =
  'button, a[href], [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [role="tab"], summary, select, label:has(> input)';

/** The computed properties a hover or a press may change. */
const PROPS = [
  'background-color',
  'background-image',
  'opacity',
  'box-shadow',
  'color',
  'border-color',
  'text-decoration-line',
  'transform',
];

/** Marks every enabled, visible control inside `scope` with data-hover-id and returns their names. */
async function markControls(page: Page, scope: string): Promise<string[]> {
  return page.evaluate(
    ([selector, scope]) => {
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
      };
      // The language in use is a pressed toggle that does nothing (pointer-cursor.e2e.ts); the skip link shows only
      // with the focus.
      const skipped = (el: Element) =>
        el.matches(':disabled') ||
        el.matches('button[lang][aria-pressed="true"]') ||
        el.getAttribute('aria-disabled') === 'true' ||
        el.closest('[inert]') !== null ||
        el.matches('a[href="#main"]');
      document
        .querySelectorAll('[data-hover-id]')
        .forEach((el) => el.removeAttribute('data-hover-id'));
      const found = [...document.querySelectorAll(`${scope} :is(${selector})`)].filter(
        (el) => visible(el) && !skipped(el),
      );
      return found.map((el, i) => {
        el.setAttribute('data-hover-id', String(i));
        const name = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40);
        const cls = String(el.getAttribute('class') ?? '').split(' ')[0];
        return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''} "${name}"`;
      });
    },
    [CONTROLS, scope] as const,
  );
}

/** The look of a control: its own styles, its descendants', its parent's, and every ::before and ::after. */
function look(control: Locator): Promise<string> {
  return control.evaluate((root, props) => {
    const els = [root, ...root.querySelectorAll('*')].slice(0, 40);
    if (root.parentElement) els.push(root.parentElement);
    const parts: string[] = [];
    for (const el of els) {
      for (const pseudo of [null, '::before', '::after']) {
        const cs = getComputedStyle(el, pseudo);
        parts.push(props.map((p) => cs.getPropertyValue(p)).join('|'));
      }
    }
    return parts.join('\n');
  }, PROPS);
}

/** Material state layers and our transitions take up to 150 ms. */
const settle = (page: Page) => page.waitForTimeout(200);

/** The controls inside `scope` that look the same with the mouse on them, and pressed. */
async function withoutStates(page: Page, scope = 'body') {
  const names = await markControls(page, scope);
  expect(names.length, `controls in ${scope}`).toBeGreaterThan(0);
  const hover: string[] = [];
  const press: string[] = [];
  const focusedHover: string[] = [];
  for (let i = 0; i < names.length; i++) {
    const control = page.locator(`[data-hover-id="${i}"]`);
    if (!(await control.isVisible())) continue;
    await control.scrollIntoViewIfNeeded();
    await page.mouse.move(1, 1);
    await settle(page);
    const rest = await look(control);
    const box = (await control.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await settle(page);
    if ((await look(control)) === rest) hover.push(names[i]!);
    await page.mouse.down();
    await settle(page);
    const pressed = await look(control);
    await page.mouse.move(1, 1);
    await page.mouse.up();
    if (pressed === rest) press.push(names[i]!);
    // Focused as a dialog focuses its first button: the hover must still show (it did not on Material buttons).
    await control.focus();
    await settle(page);
    const focused = await look(control);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await settle(page);
    if ((await look(control)) === focused) focusedHover.push(names[i]!);
    await control.blur();
  }
  return { hover, press, focusedHover };
}

async function expectStates(page: Page, scope?: string) {
  const { hover, press, focusedHover } = await withoutStates(page, scope);
  expect(hover, 'controls without a hover').toEqual([]);
  expect(press, 'controls without a pressed state').toEqual([]);
  expect(focusedHover, 'focused controls without a hover').toEqual([]);
}

test.describe('hover and pressed states', () => {
  test.use({ locale: 'pl-PL' });
  test.beforeEach(({ browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'hover is a desktop matter');
  });

  for (const route of ROUTES) {
    test(`every enabled control on ${route} shows a hover and a pressed state`, async ({
      page,
    }) => {
      // The board alone has 35 cells, each hovered and pressed.
      test.setTimeout(240_000);
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectStates(page);
    });
  }

  test('the Wyczyść (Clear) confirm dialog', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'T', exact: true }).first().click();
    await page.locator('.count-actions').getByRole('button', { name: 'Wyczyść' }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expectStates(page, 'mat-dialog-container');
  });

  test('the camera help dialog, with "Spróbuj ponownie" (Try again) focused at open', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const status = Object.assign(new EventTarget(), { state: 'denied' });
      const query = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = (async (d: PermissionDescriptor) =>
        d.name === ('camera' as PermissionName)
          ? (status as unknown as PermissionStatus)
          : query(d)) as typeof navigator.permissions.query;
      navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException('Permission denied', 'NotAllowedError');
      };
    });
    await page.goto('/');
    await page.getByRole('button', { name: /^Bez zgody: jak włączyć kamerę/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Jak włączyć kamerę' });
    await expect(dialog.getByRole('button', { name: 'Spróbuj ponownie' })).toBeFocused();
    await expectStates(page, 'mat-dialog-container');
  });

  test('a toast with Cofnij (Undo) and its close button', async ({ page }) => {
    await page.goto('/sentences');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // A sentence to delete: typed in Liczenie (Counting) and read aloud is slower, so the phrases form adds one.
    const add = page.getByRole('textbox').first();
    await add.fill('Dzień dobry');
    await add.press('Enter');
    await expect(toast(page)).toBeVisible();
    await expectStates(page, '.mat-mdc-snack-bar-container:not([mat-exit])');
  });
});
