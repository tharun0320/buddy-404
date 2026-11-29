import { test, expect } from '@playwright/test';

const STAGE1_ASSETS = [
  '/assets/js/buddy.js',
  // Stage 1L: the code-first room SVGs (keyboard/mouse/floppies) were removed; the assembled page's assets:
  '/assets/artwork/room-base.webp',
  '/assets/character/buddy-face.svg',
  '/assets/js/buddy-face.js',
  '/assets/js/buddy-dialogue.js',
  '/assets/css/buddy-display.css',
  '/assets/fonts/vt323-latin-400.woff2',
  '/assets/fonts/ibm-plex-mono-latin-400.woff2',
  '/assets/fonts/ibm-plex-mono-latin-600.woff2',
];

test.describe('Stage 1 cinematic 1995 room & Buddy opening screen', () => {
  test('all Stage 1 local assets return 200 OK and load cleanly on nested /a/b/c', async ({
    request,
    page,
  }) => {
    for (const asset of STAGE1_ASSETS) {
      const res = await request.get(asset, { maxRedirects: 0 });
      expect(res.status(), `Expected 200 for ${asset}`).toBe(200);
    }

    const failedAssets = [];
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.request().resourceType() !== 'document' && res.status() >= 400) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    const docRes = await page.goto('/a/b/c', { waitUntil: 'networkidle' });
    expect(docRes?.status()).toBe(404);
    expect(failedAssets).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('renders opening dialogue, all 8 reusable expressions, and zero audio elements', async ({
    page,
  }) => {
    await page.goto('/pricng');
    await expect(page.locator('h1')).toHaveText("404: DON'T SAVE ME");
    await expect(page.locator('.buddy-greeting-lead')).toContainText('Oh! There you are.');
    // Stage 1L: the opening line lives in the recovery readout; the CRT shows the reference prompt.
    await expect(page.locator('.buddy-greeting-lead')).toContainText('Let me find you a real way home.');
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText("The page you're looking for isn't here.");
    await expect(page.locator('audio, video')).toHaveCount(0);

    const expectedExpressions = [
      'asleep',
      'waking',
      'neutral',
      'curious',
      'happy',
      'worried',
      'corrupted',
      'relieved',
    ];

    for (const expr of expectedExpressions) {
      await page.evaluate((name) => window.BUDDY_STAGE1.setExpression(name), expr);
      await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', expr);
      await expect(page.locator(`#buddy-face-svg .expr-${expr}`)).toBeVisible();
    }
  });

  test('Stay and talk to Buddy updates dialogue and fires Stage 2 continuation hook', async ({
    page,
  }) => {
    await page.goto('/nope');
    await page.evaluate(() => {
      window.__stayEvents = [];
      window.addEventListener('buddy:stay-requested', (e) => {
        window.__stayEvents.push(e.detail);
      });
    });

    const talkBtn = page.locator('[data-talk-trigger]');
    await expect(talkBtn).toBeVisible();
    await talkBtn.click();

    await expect(page.locator('[data-buddy-dialogue]')).toContainText('The pages people wrote');
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'happy');
    const events = await page.evaluate(() => window.__stayEvents);
    expect(events).toHaveLength(1);
    expect(events[0].requestedPath).toBe('/nope');
  });

  test('desk lamp toggles warm and dim room lighting states accessibly', async ({ page }) => {
    await page.goto('/nope');
    const stage = page.locator('[data-room-stage]');
    const lampBtn = page.locator('[data-lamp-toggle]');

    await expect(stage).toHaveAttribute('data-lighting', 'warm');
    await expect(lampBtn).toHaveAttribute('aria-pressed', 'true');

    await lampBtn.click();
    await expect(stage).toHaveAttribute('data-lighting', 'dim');
    await expect(lampBtn).toHaveAttribute('aria-pressed', 'false');
  });

  test('responsive layout has zero horizontal overflow at desktop and mobile viewports', async ({
    page,
  }) => {
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
      { width: 390, height: 844 },
      { width: 360, height: 740 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto('/pricng', { waitUntil: 'networkidle' });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow, `Overflow detected at ${vp.width}x${vp.height}`).toBe(false);
      await expect(page.locator('a[data-home-link]')).toBeVisible();
    }
  });

  test('respects prefers-reduced-motion immediately without wake delay', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/pricng');
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'happy');
    await context.close();
  });
});
