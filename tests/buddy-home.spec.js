import { test, expect } from '@playwright/test';

const OUTCOME_KEY = 'buddy404.outcome';

test.describe('Buddy-only root homepage (/) and corporate route removal', () => {
  test('desktop root (/) renders Buddy room at 200 OK with the cinematic demo opening, controls, and no corporate links', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const res = await page.goto('/');
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle('404: NOT FOUND — Demo');
    await expect(page.locator('img.crt-room-base')).toHaveAttribute('src', '/assets/artwork/room-base.webp');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
    await expect(page.locator('[data-crt-error]')).toHaveText("The page you're looking for isn't here.");
    await expect(page.locator('[data-talk-trigger]')).toHaveText('Stay with Buddy');
    await expect(page.locator('a[data-home-link]')).toBeInViewport();
    await expect(page.getByText('404 demo · HTTP 200', { exact: true })).toHaveCount(0);
    await expect(page.locator('[data-home-replay]')).toBeHidden();
    await expect(page.locator('[data-sound-card]')).toBeVisible();
    await expect(page.locator('[data-lang-select]')).toBeVisible();
    await expect(page.locator('[data-readable-toggle]')).toBeVisible();
    await expect(page.locator('a[href="/about/"], a[href="/pricing/"], a[href="/contact/"]')).toHaveCount(0);

    // Language switch keeps the original localized error prompt
    await page.locator('[data-lang-select]').selectOption('ta');
    await expect(page.locator('[data-crt-error]')).toHaveText('நீங்கள் தேடும் பக்கம் இங்கே இல்லை.');
    await page.locator('[data-lang-select]').selectOption('hi');
    await expect(page.locator('[data-crt-error]')).toHaveText('आप जो पेज खोज रहे हैं, वह यहाँ नहीं है।');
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
    const home = page.getByRole('link', { name: 'Return home' });
    const [returned] = await Promise.all([page.waitForNavigation(), home.click()]);
    expect(returned.status()).toBe(200);
    await expect(page.locator('#room-stage')).toHaveAttribute('data-crt-mode', 'opening');
    await expect(page.getByRole('button', { name: 'Stay with Buddy' })).toBeVisible();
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

    const saved = await page.evaluate((k) => localStorage.getItem(k), OUTCOME_KEY);
    expect((await page.goto('/some/missing/page')).status()).toBe(404);
    await expect(page.locator('[data-story-card]')).toContainText('BUDDY: OFFLINE.');
    const [res] = await Promise.all([
      page.waitForNavigation(),
      page.getByRole('link', { name: 'Return home' }).click(),
    ]);
    expect(res.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    expect(await page.evaluate((k) => localStorage.getItem(k), OUTCOME_KEY)).toBe(saved);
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
      await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
      await expect(page.locator('[data-talk-trigger]')).toBeVisible();
      for (const control of ['[data-home-link]', '[data-talk-trigger]']) {
        expect((await page.locator(control).boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      await expect(page).toHaveTitle('404: NOT FOUND — Demo');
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
