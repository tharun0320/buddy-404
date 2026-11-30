import { expect, test } from '@playwright/test';

for (const [width, height] of [[320, 568], [360, 740]]) {
  test(`recovery shows the genuine destination on the first screen at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/pricng');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('link', { name: /Did you mean \/pricing\// })).toBeInViewport({ ratio: 0.99 });
    await expect(page.getByRole('link', { name: 'Return home' })).toBeInViewport({ ratio: 0.99 });
  });
}

for (const [path, code] of [['/pricng', 404], ['/unknown/standby/check', 404]]) {
  test('desktop standby keeps only sound and language at ' + path, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect((await page.goto(path)).status()).toBe(code);
    const home = page.getByRole('link', { name: 'Return home' });
    const power = page.getByRole('button', { name: 'Monitor power', exact: true });
    const switchPosition = await power.boundingBox();
    await home.focus();
    await page.evaluate(() => window.BUDDY_ROOM.setMonitor(false));
    await expect(page.locator('.buddy-display')).toHaveCSS('opacity', '0');
    await expect(page.locator('[data-safety-mount] #recovery')).toHaveCount(0);
    await expect(page.locator('[data-recovery-status]')).toBeHidden();
    await expect(page.locator('[data-recovery-details]')).toBeHidden();
    await expect(home).toHaveCount(0);
    await expect(power).toBeFocused();
    expect(await power.boundingBox()).toEqual(switchPosition);
    await expect(page.locator('.safety__tools button:visible, .safety__tools select:visible')).toHaveCount(2);
    const dock = await page.locator('.safety').boundingBox();
    const language = await page.locator('[data-lang-select]').boundingBox();
    expect(dock.height).toBeCloseTo(30, 0);
    expect(1366 - language.x - language.width).toBeCloseTo(16, 0);
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await expect(power).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('.crt-screen-viewport').getByRole('link', { name: 'Return home' })).toBeVisible();
  });
}

test('the mobile dialogue live region exists before the first line', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/pricng');
  const caption = page.locator('[data-buddy-live]');
  await expect(caption).toBeVisible();
  await expect(caption).toHaveAttribute('aria-live', 'polite');
  await page.locator('[data-talk-trigger]').click();
  await expect(caption).toContainText('You stayed?');
});

test('changing reduced-motion preference respects the wake target and standby', async ({ page }) => {
  await page.clock.install();
  await page.goto('/nope');
  const face = page.locator('[data-buddy-face]');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(face).toHaveAttribute('data-expression', 'happy');
  await page.getByRole('button', { name: 'Monitor power' }).click();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(face).toHaveAttribute('data-expression', 'asleep');
});
