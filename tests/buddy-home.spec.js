import { test, expect } from '@playwright/test';

const OUTCOME_KEY = 'buddy404.outcome';

test.describe('Buddy-only root homepage (/) and corporate route removal', () => {
  test('desktop root (/) renders Buddy room at 200 OK with connected status, controls, and no corporate links', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const res = await page.goto('/');
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle('404: NOT FOUND');
    await expect(page.locator('img.crt-room-base')).toHaveAttribute('src', '/assets/artwork/room-base.webp');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await expect(page.locator('h1')).toHaveText('CONNECTION: OK');
    await expect(page.locator('[data-crt-error]')).toHaveText("You're connected. Buddy kept the lamp on.");
    await expect(page.locator('[data-talk-trigger]')).toHaveText('Stay with Buddy');
    await expect(page.locator('a[data-home-link]')).toBeHidden();
    await expect(page.locator('[data-home-replay]')).toBeHidden();
    await expect(page.locator('[data-sound-card]')).toBeVisible();
    await expect(page.locator('[data-lang-select]')).toBeVisible();
    await expect(page.locator('[data-readable-toggle]')).toBeVisible();
    await expect(page.locator('a[href="/about/"], a[href="/pricing/"], a[href="/contact/"]')).toHaveCount(0);

    // Language switch on / updates connected prompt cleanly
    await page.locator('[data-lang-select]').selectOption('ta');
    await expect(page.locator('[data-crt-error]')).toContainText('இணைப்பு வெற்றிகரமாக உள்ளது');
    await page.locator('[data-lang-select]').selectOption('hi');
    await expect(page.locator('[data-crt-error]')).toContainText('कनेक्शन सफल है');
    await page.locator('[data-lang-select]').selectOption('en');

    // Terminal STATUS on / reports 200 OK and DIR lists only /
    await page.getByRole('button', { name: "Open Buddy's terminal" }).click();
    await page.getByRole('button', { name: 'STATUS' }).click();
    await expect(page.locator('.terminal__log')).toContainText('CONNECTION .......... 200 OK');
    await page.getByRole('button', { name: 'DIR' }).click();
    await expect(page.locator('.terminal__log')).toContainText('REAL PAGE:   /');
    await expect(page.locator('.terminal__log')).not.toContainText('/pricing/');
    await page.keyboard.press('Escape');

    // Stay with Buddy starts the story cleanly on /
    await page.locator('[data-talk-trigger]').click();
    await expect(page.locator('#room-stage')).toHaveAttribute('data-crt-mode', 'conversation');
    await expect(page.locator('a[data-home-link]')).toBeVisible();
  });

  test('root (/) restores normal Buddy opening after a saved ending and exposes explicit Replay story reset', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/');
    await page.evaluate((k) => {
      localStorage.setItem(k, JSON.stringify({
        schemaVersion: 1,
        completedEnding: 'A',
        selectedMemoryIds: [],
        hasCompletedRescue: false,
      }));
      localStorage.setItem('unrelated', 'keep');
    }, OUTCOME_KEY);

    const res = await page.goto('/');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('CONNECTION: OK');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await expect(page.locator('[data-talk-trigger]')).toHaveText('Stay with Buddy');
    const replayBtn = page.locator('[data-home-replay]');
    await expect(replayBtn).toBeVisible();
    await expect(replayBtn).toHaveText('Replay story');

    await replayBtn.click();
    await expect(replayBtn).toBeHidden();
    expect(await page.evaluate((k) => [localStorage.getItem(k), localStorage.getItem('unrelated')], OUTCOME_KEY)).toEqual([null, 'keep']);
  });

  for (const [w, h] of [[390, 844], [360, 740]]) {
    test(`mobile ${w}x${h} root (/) uses compact Buddy toolbar, collapsed Settings, 44px targets, and zero overflow`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const res = await page.goto('/');
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText('CONNECTION: OK');
      await expect(page.locator('[data-talk-trigger]')).toBeVisible();
      expect((await page.locator('[data-talk-trigger]').boundingBox()).height).toBeGreaterThanOrEqual(44);
      await expect(page.locator('[data-mobile-settings]')).toBeHidden();
      await expect(page.locator('[data-room-control="lamp"]')).toBeVisible();
      await expect(page.locator('[data-room-control="monitor"]')).toBeVisible();
      await expect(page.locator('[data-room-control="terminal"]')).toBeVisible();
      await expect(page.locator('[data-room-control="settings"]')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    });
  }

  test('deleted corporate routes return genuine HTTP 404 with Return home back to /', async ({ page }) => {
    for (const removed of ['/about/', '/pricing/', '/contact/']) {
      const res = await page.goto(removed);
      expect(res?.status(), `${removed} must return 404`).toBe(404);
      await expect(page).toHaveTitle('404 – Not Found');
      await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
      await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
      await expect(page.locator('a[data-home-link]')).toHaveAttribute('href', '/');
    }
  });
});
