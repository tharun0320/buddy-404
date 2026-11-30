// Stage 1F — keyboard hotspot: alignment, accessible activation, no conflict with CRT power button.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const HARNESS = fs.readFileSync(path.resolve('tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const URL = '/__dev/stage1f-keyboard-harness.html';
const EXPECTED_BOX = { left: 0.251953, top: 0.751736, width: 0.527344, height: 0.173611 };
const VIEWPORTS = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];

async function openHarness(page, query = '') {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(`**${URL}*`, (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HARNESS }));
  await page.goto(URL + query);
  await page.waitForFunction(() => document.getElementById('room-base').complete && window.STAGE1F_HARNESS?.getMetrics);
  return errors;
}

// master-pixel (1024x576) -> page coordinates
const at = async (page, x, y) => {
  const m = await page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
  return { x: m.stage.left + (x / 1024) * m.stage.width, y: m.stage.top + (y / 576) * m.stage.height };
};
const events = (page) => page.evaluate(() => window.STAGE1F_HARNESS.events);

test.describe('Stage 1F keyboard hotspot harness', () => {
  for (const [w, h] of VIEWPORTS) {
    test(`hotspot scales with the room at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const errors = await openHarness(page);
      const m = await page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
      for (const k of Object.keys(EXPECTED_BOX)) expect(m.keyboardBox[k]).toBeCloseTo(EXPECTED_BOX[k], 3);
      // polygon stays inside obj-17 bounds and well below the CRT power button
      expect(m.keyboardPolygon.left).toBeGreaterThanOrEqual(m.keyboardBox.left - 0.001);
      expect(m.keyboardPolygon.left + m.keyboardPolygon.width).toBeLessThanOrEqual(m.keyboardBox.left + m.keyboardBox.width + 0.001);
      expect(m.keyboardPolygon.top).toBeGreaterThan(m.powerButton.top + m.powerButton.height + 0.02);
      expect(errors).toEqual([]);
    });
  }

  test('pointer hits only the keyboard silhouette, not floppy, manual or power button', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openHarness(page);
    const c = await at(page, 528, 480);
    await page.mouse.click(c.x, c.y);
    expect(await events(page)).toEqual([{ hotspot: 'keyboard', input: 'pointer' }]);
    expect(await page.evaluate(({ x, y }) => getComputedStyle(document.elementFromPoint(x, y)).cursor, c)).toBe('pointer');

    for (const [x, y] of [[850, 490], [130, 500], [270, 440], [790, 445]]) {
      const p = await at(page, x, y); // floppy, manual, empty corners of the bounding box
      await page.mouse.click(p.x, p.y);
    }
    const pw = await at(page, 671, 401);
    await page.mouse.click(pw.x, pw.y);
    expect(await events(page)).toHaveLength(1);
    await expect(page.locator('#crt-power-led')).toHaveAttribute('data-power-state', 'standby');
  });

  test('touch tap activates the hotspot', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 576 }, hasTouch: true });
    const page = await ctx.newPage();
    await openHarness(page);
    const c = await at(page, 528, 480);
    await page.touchscreen.tap(c.x, c.y);
    expect((await events(page))[0]).toMatchObject({ hotspot: 'keyboard' });
    await ctx.close();
  });

  test('one tab stop after the power button; Enter and Space dispatch the event; focus ring only when focused', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 576 });
    await openHarness(page);
    const hotspot = page.getByRole('button', { name: "Open Buddy's terminal" });
    await expect(hotspot).toHaveCount(1);
    const stroke = () => page.evaluate(() => getComputedStyle(document.querySelector('.room-hotspot__shape')).stroke);
    expect(await stroke()).toBe('none');

    await page.keyboard.press('Tab');
    await expect(page.locator('#crt-power-button')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(hotspot).toBeFocused();
    expect(await stroke()).not.toBe('none');

    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect(await events(page)).toEqual([
      { hotspot: 'keyboard', input: 'keyboard' },
      { hotspot: 'keyboard', input: 'keyboard' },
    ]);
    await expect(page.locator('#harness-event-log')).toContainText('buddy:terminal-requested');
    await expect(page.locator('#crt-power-led')).toHaveAttribute('data-power-state', 'normal');
  });

  test('reduced motion removes hotspot transitions', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await openHarness(page);
    const m = await page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
    expect(m.reducedMotion).toBe(true);
    expect(m.shapeTransition).toBe('0s');
    await ctx.close();
  });

  test('production 404 page ships the terminal hotspot from Stage 4 with the same geometry and event', async ({ page }) => {
    await page.goto('/nope');
    // Hidden until Stage 4; now the keyboard opens Buddy's terminal through the unchanged polygon and event.
    await expect(page.locator('.room-hotspot--keyboard')).toBeVisible();
    await expect(page.getByRole('button', { name: "Open Buddy's terminal" })).toHaveCount(1);
    expect(await page.evaluate(() => { let n = 0; document.addEventListener('buddy:terminal-requested', () => n++); document.querySelector('.room-hotspot--keyboard').click(); return n; })).toBe(1);
  });
});
