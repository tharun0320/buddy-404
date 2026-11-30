// Stage 1M — mobile camera (close-up of the same room), mobile room controls, shared state across layouts.
import { test, expect } from '@playwright/test';

const CAM = { x: 316, y: 84, w: 416, h: 416 };
const MOBILE = [[320, 568], [360, 740], [360, 800], [375, 667], [390, 844], [393, 852], [412, 915], [430, 932], [768, 1024], [844, 390]];

function watch(page) {
  const errors = [], failed = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
  page.on('response', (r) => { if (r.request().resourceType() !== 'document' && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  return { errors, failed };
}
const rect = (page, sel) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().toJSON());
const px = (page, sel) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));

test.describe('Stage 1M mobile camera', () => {
  for (const [w, h] of MOBILE) {
    test(`${w}x${h}: one shared camera for every layer, readable, no overflow`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const watched = watch(page);
      expect((await page.goto('/pricng')).status()).toBe(404);
      await page.waitForFunction(() => window.BUDDY_STAGE1);
      const scene = await rect(page, '.scene');
      const stage = await rect(page, '[data-room-stage]');
      const ctl = await rect(page, '[data-room-controls]');
      const s = scene.width / CAM.w; // CSS px per master px
      expect(scene.height / scene.width).toBeCloseTo(CAM.h / CAM.w, 2);
      expect(stage.width).toBeCloseTo(1024 * s, 0);
      expect(stage.left).toBeCloseTo(scene.left - CAM.x * s, 0);
      expect(stage.top).toBeCloseTo(scene.top - CAM.y * s, 0);
      for (const k of ['x', 'y', 'width', 'height']) expect(ctl[k]).toBeCloseTo(stage[k], 1);
      // CRT glass and Buddy keep their master geometry inside the camera and stay fully in frame
      const glass = await rect(page, '.crt-screen-viewport');
      const face = await rect(page, '#buddy-face-svg');
      const norm = (r) => [(r.left - stage.left) / s, (r.top - stage.top) / s, r.width / s, r.height / s];
      norm(glass).forEach((v, i) => expect(v).toBeCloseTo([378, 137, 292, 217][i], 0));
      norm(face).forEach((v, i) => expect(v).toBeCloseTo([440, 168, 148, 100][i], 0));
      expect(glass.left).toBeGreaterThanOrEqual(scene.left);
      expect(glass.right).toBeLessThanOrEqual(scene.right + 0.5);
      expect(glass.top).toBeGreaterThanOrEqual(scene.top);
      // readable without zoom
      expect(await px(page, 'h1')).toBeGreaterThanOrEqual(20);
      expect(await px(page, '.buddy-display__prompt')).toBeGreaterThanOrEqual(14);
      expect(await px(page, '.recovery__dialogue')).toBeGreaterThanOrEqual(16);
      expect(await px(page, '.recovery__details')).toBeGreaterThanOrEqual(14);
      // 44x44 targets, including the optional directory links after opening Settings and disclosure.
      await page.locator('[data-settings-toggle]').click();
      await page.locator('[data-recovery-details] summary').click();
      for (const sel of ['a[data-home-link]', '[data-talk-trigger]', '[data-room-control="lamp"]', '[data-room-control="monitor"]', '[data-room-control="settings"]', '.suggestion-link', '[data-recovery-details] summary', '.recovery__directory a']) {
        const b = await rect(page, sel);
        expect(b.height, sel).toBeGreaterThanOrEqual(44);
        expect(b.width, sel).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
      expect(watched.errors).toEqual([]);
      expect(watched.failed).toEqual([]);
    });
  }

  test('physical hotspots leave the tab order on mobile; the room controls take their place', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/pricng');
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.locator('a[data-home-link]')).toBeFocused();
    const focused = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      focused.push(await page.evaluate(() => { const a = document.activeElement; return a.dataset.roomControl || (a.matches('[data-lamp-toggle], .crt-hw-btn') ? 'PHYSICAL' : a.textContent.trim()); }));
    }
    expect(focused).toContain('lamp');
    expect(focused).toContain('monitor');
    expect(focused).not.toContain('PHYSICAL');
    expect(focused).toContain('terminal'); // Stage 4: the terminal room control replaces the hidden keyboard hotspot
    for (const deferred of ['telephone', 'floppy']) await expect(page.locator(`[data-room-control="${deferred}"]`)).toBeHidden();
    await expect(page.getByRole('button', { name: "Open Buddy's terminal" })).toHaveCount(1);
  });

  test('mobile lamp and monitor drive the same state as the physical controls, across resizes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/pricng');
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    await page.evaluate(() => { window.__lamp = 0; document.addEventListener('buddy:lamp-requested', () => window.__lamp++); });
    await page.locator('[data-room-control="lamp"]').click();
    await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-lighting', 'dim');
    await expect(page.locator('[data-room-control="lamp"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-lamp-toggle]')).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => window.__lamp)).toBe(1);
    expect(await page.locator('[data-room-control="lamp"]').evaluate((e) => getComputedStyle(e, '::after').content)).toBe('"OFF"');

    await page.locator('[data-room-control="monitor"]').click();
    await expect(page.locator('#room-stage')).toHaveAttribute('data-monitor', 'standby');
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
    for (const sel of ['[data-room-control="monitor"]', '.crt-hw-btn--power']) await expect(page.locator(sel)).toHaveAttribute('aria-pressed', 'false');
    expect(await page.locator('[data-room-control="monitor"]').evaluate((e) => getComputedStyle(e, '::after').content)).toBe('"STANDBY"');

    // desktop layout: the physical controls show the same state and still work
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('[data-room-control="lamp"]')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Monitor power' })).toHaveAttribute('aria-pressed', 'false');
    await page.getByRole('button', { name: 'Monitor power' }).click();
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
    await page.waitForTimeout(550); // lamp cooldown
    await page.getByRole('button', { name: 'Toggle desk lamp' }).click();
    await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-lighting', 'warm');
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[data-room-control="lamp"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-room-control="monitor"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('dialogue, controller and step survive resize and orientation changes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/nope');
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    await page.evaluate(() => { window.__stay = []; window.__ctl = window.BUDDY_STAGE1; window.addEventListener('buddy:stay-requested', (e) => window.__stay.push(e.detail.step)); });
    await page.locator('[data-talk-trigger]').click();
    const line = 'You stayed? Most people leave before I finish blinking.';
    await expect(page.locator('[data-buddy-live]')).toHaveText(line);
    await expect(page.locator('.crt-screen-viewport [data-buddy-dialogue]')).toBeVisible();
    await expect(page.locator('[data-safety-mount] [data-buddy-dialogue]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '404: NOT FOUND' })).toHaveCount(1);
    for (const [w, h] of [[844, 390], [1280, 720], [360, 740]]) {
      await page.setViewportSize({ width: w, height: h });
      await expect(page.locator('[data-buddy-dialogue]')).toHaveText(line);
    }
    expect(await page.evaluate(() => window.__ctl === window.BUDDY_STAGE1 && document.querySelectorAll('[data-buddy-face]').length === 1)).toBe(true);
    expect(await page.evaluate(() => window.__stay)).toEqual([1]);
  });

  test('long and malformed paths stay inside 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/%E0%A4%A/' + 'averyveryverylongsegment-'.repeat(12));
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    await expect(page.locator('a[data-home-link]')).toBeVisible();
    await page.locator('[data-settings-toggle]').click();
    await page.locator('[data-recovery-details] summary').click();
    await expect(page.locator('[data-requested-path]')).toBeVisible();
  });

  test('reduced motion on mobile: immediate face and dialogue', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/pricng');
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await page.locator('[data-talk-trigger]').click();
    await expect(page.locator('[data-buddy-live]')).toContainText('You stayed?');
    await ctx.close();
  });

  test('desktop keeps the full room and the physical controls; mobile controls stay out', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/pricng');
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    const stage = await rect(page, '[data-room-stage]');
    // desktop camera (Stage 1M.1): the room covers the full width at desktop scale, not the mobile close-up scale
    expect(stage.left).toBeLessThanOrEqual(0.5);
    expect(stage.right).toBeGreaterThanOrEqual(1280 - 0.5);
    expect(stage.width / 1280).toBeLessThan(1.2);
    expect(stage.width / stage.height).toBeCloseTo(16 / 9, 2);
    await expect(page.getByRole('button', { name: 'Toggle desk lamp' })).toBeVisible();
    await expect(page.locator('.recovery__room-controls')).toBeHidden();
    expect(await px(page, '.recovery__dialogue')).toBeGreaterThanOrEqual(13);
  });
});

test.describe('Stage 1M mobile without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } });

  test('close-up with the static face, readable 404, Home and directory; JS-only controls hidden', async ({ page }) => {
    expect((await page.goto('/a/b/c')).status()).toBe(404);
    await expect(page.locator('[data-buddy-face-slot] img')).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('a[data-home-link]')).toBeVisible();
    for (const href of ['/about/', '/pricing/', '/contact/']) await expect(page.locator(`nav a[href="${href}"]`)).toBeVisible();
    await expect(page.locator('[data-room-control="lamp"]')).toBeHidden();
    await expect(page.locator('[data-talk-trigger]')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
});
