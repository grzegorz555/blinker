// Spec 012, R4: when the browser blocks the camera, "Bez zgody" (No permission) says how to allow it (the author,
// 2026-11-29). The browser's answer is faked: getUserMedia rejects with NotAllowedError, and the Permissions API says
// "denied" until the test allows the camera.
import { expect, test } from './support/test';
import { expectNoA11yViolations } from './support/a11y';

test.use({ locale: 'pl-PL' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as {
      camStatus: EventTarget & { state: string };
      gumCalls: number;
      allowCamera: () => void;
    };
    const status = Object.assign(new EventTarget(), { state: 'denied' });
    w.camStatus = status;
    w.gumCalls = 0;
    w.allowCamera = () => {
      status.state = 'granted';
      status.dispatchEvent(new Event('change'));
    };
    const query = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = (async (d: PermissionDescriptor) =>
      d.name === ('camera' as PermissionName)
        ? (status as unknown as PermissionStatus)
        : query(d)) as typeof navigator.permissions.query;
    const getUserMedia = async () => {
      w.gumCalls++;
      throw new DOMException('Permission denied', 'NotAllowedError');
    };
    // WebKit on Windows has no mediaDevices at all; the fake gives it one, so every project reaches the denial.
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = getUserMedia;
    else Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia } });
  });
});

test('"Bez zgody" (No permission) opens the steps for this device; axe passes; Esc returns the focus', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  const open = page.getByRole('button', { name: /^Bez zgody: jak włączyć kamerę/ });
  await expect(open).toBeVisible();
  const box = (await open.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);

  await open.click();
  const dialog = page.getByRole('dialog', { name: 'Jak włączyć kamerę' });
  await expect(dialog).toBeVisible();
  const steps = dialog.getByTestId('camera-help-steps').getByRole('listitem');
  await expect(steps).toHaveCount(3);
  const first = {
    'desktop-chromium': 'ikonę ustawień strony',
    'pixel-chromium': 'Ustawienia witryn',
    'iphone-webkit': 'Safari',
  }[testInfo.project.name]!;
  await expect(steps.first()).toContainText(first);
  // Blocked: the browser cannot ask again, so only the steps, the reload hint and "Zamknij" (Close).
  await expect(dialog.getByTestId('camera-help-reload')).toContainText('odśwież stronę');
  await expect(dialog.getByRole('button', { name: 'Spróbuj ponownie' })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Zamknij' })).toBeFocused();
  await expectNoA11yViolations(page);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
});

test('"Spróbuj ponownie" (Try again) asks again; refused, the help returns with only the steps and "Zamknij" (Close)', async ({
  page,
}) => {
  // The browser would ask again ("prompt"), but the person refuses once more.
  await page.addInitScript(() => {
    (window as unknown as { camStatus: { state: string } }).camStatus.state = 'prompt';
  });
  await page.goto('/');
  await page.getByRole('button', { name: /^Bez zgody/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Jak włączyć kamerę' });
  await expect(dialog.getByTestId('camera-help-prompt')).toBeVisible();
  const before = await page.evaluate(() => (window as unknown as { gumCalls: number }).gumCalls);
  await dialog.getByRole('button', { name: 'Spróbuj ponownie' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { gumCalls: number }).gumCalls))
    .toBeGreaterThan(before);
  await expect(dialog.getByTestId('camera-help-still-blocked')).toBeVisible();
  await expect(dialog.getByTestId('camera-help-steps').getByRole('listitem')).toHaveCount(3);
  await expect(dialog.getByRole('button', { name: 'Spróbuj ponownie' })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Zamknij' })).toBeFocused();
  await expectNoA11yViolations(page);
});

test('allowed in the browser settings while open, the camera starts again by itself', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /^Bez zgody/ })).toBeVisible();
  const before = await page.evaluate(() => (window as unknown as { gumCalls: number }).gumCalls);
  await page.evaluate(() => (window as unknown as { allowCamera: () => void }).allowCamera());
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { gumCalls: number }).gumCalls))
    .toBeGreaterThan(before);
});

for (const width of [360, 320]) {
  test(`at ${width} px the top bar keeps one row with the help button`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('/');
    const open = page.getByRole('button', { name: /^Bez zgody/ });
    await expect(open).toBeVisible();
    for (const control of await page
      .locator('.shell-top .pause-btn, .shell-top app-camera-chip')
      .all()) {
      const b = (await control.boundingBox())!;
      expect(b.x + b.width).toBeLessThanOrEqual(width);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({
      path: testInfo.outputPath(`bar-${width}.png`),
      clip: { x: 0, y: 0, width, height: 80 },
    });
  });
}
