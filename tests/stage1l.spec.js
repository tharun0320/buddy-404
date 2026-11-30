// Stage 1L — the assembled production 404 page (site/404.html), not a harness.
import { test, expect } from '@playwright/test';

const DESKTOP = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];

function watch(page) {
  const errors = [];
  const failed = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); }); // the document itself is a real 404
  page.on('response', (r) => { if (r.request().resourceType() !== 'document' && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  return { errors, failed };
}
const master = async (page, x, y) => {
  const r = await page.locator('[data-room-controls]').boundingBox();
  return [r.x + (x / 1024) * r.width, r.y + (y / 576) * r.height];
};

test.describe('Stage 1L production assembly', () => {
  test('the photographic room, live Buddy and recovery readout are all on /pricng', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const w = watch(page);
    const res = await page.goto('/pricng');
    expect(res.status()).toBe(404);
    await expect(page.locator('img.crt-room-base')).toHaveAttribute('src', '/assets/artwork/room-base.webp');
    await expect(page.locator('img.crt-room-base')).toHaveAttribute('alt', /November 1995 calendar .* frozen at 4:04 PM/);
    await expect(page.locator('#buddy-face-svg .expr')).toHaveCount(8); // live Stage 1K face, not the old SVG
    await expect(page.locator('[data-buddy-face]')).toHaveCount(1);
    await expect(page.locator('[data-buddy-face-slot] img')).toHaveCount(0); // static fallback replaced
    await expect(page).toHaveTitle('404 – Not Found');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
    await expect(page.locator('[data-requested-path]')).toHaveText('/pricng');
    await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
    await expect(page.locator('a[data-home-link]')).toHaveAttribute('href', '/');
    // one character controller: initBuddy on the same face returns the instance main.js created
    expect(await page.evaluate(async () => (await import('/assets/js/buddy.js')).initBuddy(document.getElementById('buddy-face-svg')) === window.BUDDY_STAGE1)).toBe(true);
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    for (const name of ['asleep', 'waking', 'neutral', 'curious', 'happy', 'worried', 'corrupted', 'relieved']) {
      await page.evaluate((n) => window.BUDDY_STAGE1.setExpression(n), name);
      await expect(page.locator(`#buddy-face-svg .expr-${name}`)).toBeVisible();
    }
    expect(w.errors).toEqual([]);
    expect(w.failed).toEqual([]);
  });

  test('unknown nested path: honest fallback, happy Buddy, no invented suggestion', async ({ page }) => {
    const res = await page.goto('/a/b/c');
    expect(res.status()).toBe(404);
    await expect(page.locator('[data-requested-path]')).toHaveText('/a/b/c');
    await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
    await expect(page.locator('[data-fallback-note]')).toContainText(/not here/i);
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
  });

  test('focus order: skip link, then Home; only working controls are focusable', async ({ page }) => {
    await page.goto('/pricng');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('a[data-home-link]')).toBeFocused();
    const order = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim()));
    }
    expect(order).toContain('Monitor power');
    expect(order).toContain('Toggle desk lamp');
    expect(order).toContain("Open Buddy's terminal"); // Stage 4 ships the terminal
    for (const deferred of ['Inspect telephone connection', "Select Buddy's backup disk"]) {
      expect(order).not.toContain(deferred);
      await expect(page.getByRole('button', { name: deferred })).toHaveCount(0); // hidden: not exposed until its stage ships
    }
  });

  test('Stay and talk: one event per advance, complete-on-click, Home always available', async ({ page }) => {
    await page.goto('/nope');
    await page.evaluate(() => { window.__stay = []; window.addEventListener('buddy:stay-requested', (e) => window.__stay.push(e.detail)); });
    const talk = page.locator('[data-talk-trigger]');
    await talk.click();
    await expect(page.locator('#room-stage')).toHaveAttribute('data-crt-mode', 'conversation');
    await expect(talk).toHaveText('Finish line', { timeout: 600 });
    await talk.click(); // still typing -> completes the line, no new event
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText('You stayed? Most people leave before I finish blinking.');
    expect(await page.evaluate(() => window.__stay)).toEqual([{ step: 1, requestedPath: '/nope' }]);
    await expect(page.locator('[data-buddy-live]')).toHaveText('You stayed? Most people leave before I finish blinking.');
    await talk.click();
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    expect(await page.evaluate(() => window.__stay.map((d) => d.step))).toEqual([1, 2]);
    await expect(talk).toHaveText('Finish line');
    await talk.click();
    await expect(talk).toHaveText('What do you do here?');
    await expect(page.locator('a[data-home-link]')).toBeVisible();
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND'); // still the page heading for assistive tech
  });

  test('lamp toggles warm/dim; monitor standby and restore never trap the visitor', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/pricng');
    await page.evaluate(() => { window.__lamp = 0; document.addEventListener('buddy:lamp-requested', () => window.__lamp++); });
    await page.mouse.click(...(await master(page, 905, 90)));
    await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-lighting', 'dim');
    await expect(page.locator('[data-lamp-toggle]')).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => window.__lamp)).toBe(1);

    const power = page.getByRole('button', { name: 'Monitor power' });
    await power.click();
    await expect(page.locator('#room-stage')).toHaveAttribute('data-monitor', 'standby');
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
    await expect(power).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'asleep');
    await expect(page.locator('a[data-home-link]')).toBeHidden();
    await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
    await power.click();
    await expect(page.locator('.crt-screen-viewport a[data-home-link]')).toBeVisible();
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-lighting', 'dim'); // monitor and lamp are independent
  });

  for (const [w, h] of DESKTOP) {
    test(`desktop ${w}x${h}: undistorted 16:9 room above a fully visible readout`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/pricng');
      const m = await page.evaluate(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect().toJSON();
        return { scene: r('.scene'), stage: r('[data-room-stage]'), controls: r('[data-room-controls]'), recovery: r('.recovery'), glass: r('.crt-screen-viewport'), safety: r('.safety'), power: r('.crt-hw-btn--power') /* physical button (Stage 1M added a mobile [data-monitor-power] control) */, overflow: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight };
      });
      expect(m.stage.width / m.stage.height).toBeCloseTo(16 / 9, 2);
      for (const k of ['x', 'y', 'width', 'height']) expect(m.controls[k]).toBeCloseTo(m.stage[k], 1);
      // Stage 1M.1: the stage is a cover-style camera cropped by the .scene window, so the readout sits below the
      // visible scene (not below the uncropped stage) and the visible room spans (almost) the full width.
      expect(m.recovery.top).toBeGreaterThan(m.glass.top);
      expect(m.recovery.bottom).toBeLessThanOrEqual(m.glass.bottom);
      expect(m.safety.top).toBeGreaterThanOrEqual(m.scene.bottom - 0.5);
      expect(m.safety.bottom).toBeLessThanOrEqual(h + 0.5);
      expect(Math.min(m.stage.right, m.scene.right) - Math.max(m.stage.left, m.scene.left)).toBeGreaterThan(w * 0.8); // the room dominates
      expect((m.power.left - m.stage.left) / m.stage.width).toBeCloseTo(665 / 1024, 2);
      expect((m.power.top - m.stage.top) / m.stage.height).toBeCloseTo(396 / 576, 2);
      expect(m.overflow).toBe(false);
    });
  }

  for (const [w, h] of [[390, 844], [360, 740]]) {
    test(`mobile ${w}px: readable recovery, 44px controls, no overflow`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const watchers = watch(page);
      await page.goto('/pricng');
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
      // Stage 1M: the mobile camera shows the CRT h1 at reading size (the duplicate readout title was removed)
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('[data-requested-path]')).toBeHidden();
      await page.locator('[data-settings-toggle]').click();
      await page.locator('[data-recovery-details] summary').click();
      await expect(page.locator('[data-requested-path]')).toBeVisible();
      for (const sel of ['a[data-home-link]', '[data-talk-trigger]']) {
        await expect(page.locator(sel)).toBeVisible();
        expect((await page.locator(sel).boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      expect(parseFloat(await page.locator('h1').evaluate((e) => getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(20);
      expect(watchers.errors).toEqual([]);
    });
  }

  test('reduced motion: opening face and dialogue are immediate', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/pricng');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await page.locator('[data-talk-trigger]').click();
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText(/^You stayed\?.*finish blinking\.$/);
    await ctx.close();
  });
});

test.describe('Stage 1L without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('readable 404, static face, and Home work without JS; JS-only controls stay hidden', async ({ page }) => {
    const res = await page.goto('/some/unknown/deep/path');
    expect(res.status()).toBe(404);
    await expect(page).toHaveTitle('404 – Not Found');
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
    await expect(page.locator('[data-buddy-face-slot] img')).toBeVisible();
    await expect(page.locator('[data-fallback-note]')).toBeVisible();
    await expect(page.locator('a[data-home-link]')).toHaveAttribute('href', '/');
    await expect(page.locator('a[href="/about/"], a[href="/pricing/"], a[href="/contact/"]')).toHaveCount(0);
    for (const sel of ['[data-talk-trigger]', '.crt-hw-btn--power', '[data-lamp-toggle]', '[data-room-control="lamp"]', '[data-room-control="monitor"]']) await expect(page.locator(sel)).toBeHidden();
    await page.locator('a[data-home-link]').click();
    await expect(page).toHaveURL('http://127.0.0.1:4040/');
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
  });
});
