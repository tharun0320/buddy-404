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

test('monitor standby keeps the error context visible beside recovery', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pricng');
  await page.getByRole('button', { name: 'Monitor power' }).click();
  await expect(page.locator('.buddy-display')).toHaveCSS('opacity', '0');
  await expect(page.locator('.recovery').getByText('404 · Page not found')).toBeInViewport();
  await expect(page.getByRole('link', { name: /Did you mean \/pricing\// })).toBeInViewport();
  await page.getByRole('button', { name: 'Monitor power' }).click();
  await expect(page.locator('.recovery').getByText('404 · Page not found')).toBeHidden();
});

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
