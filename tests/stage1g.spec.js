// Stage 1G — telephone hotspot: alignment, accessible activation, separation from mug/floppy/keyboard/cases.
// Uses the shared room hotspot harness (tests/fixtures/stage1f-keyboard-harness.html).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const HARNESS = fs.readFileSync(path.resolve('tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const URL = '/__dev/room-hotspots-harness.html';
const TEL_BOX = { left: 0.826172, top: 0.524306, width: 0.173828, height: 0.234375 };
const KB_BOX = { left: 0.251953, top: 0.751736, width: 0.527344, height: 0.173611 };
const VIEWPORTS = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];

async function openHarness(page) {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(`**${URL}*`, (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HARNESS }));
  await page.goto(URL);
  await page.waitForFunction(() => document.getElementById('room-base').complete && window.STAGE1F_HARNESS?.getMetrics);
  return errors;
}
const at = async (page, x, y) => {
  const m = await page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
  return { x: m.stage.left + (x / 1024) * m.stage.width, y: m.stage.top + (y / 576) * m.stage.height };
};
const counts = (page) => page.evaluate(() => ({ terminal: window.STAGE1F_HARNESS.events.length, connection: window.STAGE1F_HARNESS.connectionEvents.length }));
const clickMaster = async (page, x, y) => { const p = await at(page, x, y); await page.mouse.click(p.x, p.y); };

test.describe('Stage 1G telephone hotspot', () => {
  for (const [w, h] of VIEWPORTS) {
    test(`telephone and keyboard hotspots share the room transform at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const errors = await openHarness(page);
      const m = await page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
      for (const k of Object.keys(TEL_BOX)) expect(m.telephoneBox[k]).toBeCloseTo(TEL_BOX[k], 3);
      for (const k of Object.keys(KB_BOX)) expect(m.keyboardBox[k]).toBeCloseTo(KB_BOX[k], 3);
      const tp = m.telephonePolygon, kp = m.keyboardPolygon;
      expect(tp.left).toBeGreaterThanOrEqual(m.telephoneBox.left - 0.001);
      expect(tp.left + tp.width).toBeLessThanOrEqual(1.0005);
      expect(tp.left).toBeGreaterThan(kp.left + kp.width + 0.05); // horizontally clear of the keyboard
      expect(errors).toEqual([]);
    });
  }

  test('pointer: telephone fires once; mug, floppy, keyboard, cases and empty areas never fire it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openHarness(page);
    await clickMaster(page, 960, 350); // keypad
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.connectionEvents)).toEqual([{ hotspot: 'telephone', input: 'pointer' }]);

    for (const [x, y] of [[800, 390], [863, 380], [850, 490], [990, 440], [930, 270], [870, 440], [1000, 560]]) {
      await clickMaster(page, x, y); // mug body, mug handle, floppy, cases, wall, desk, foreground desk
    }
    expect(await counts(page)).toEqual({ terminal: 0, connection: 1 });

    await clickMaster(page, 528, 480); // keyboard
    expect(await counts(page)).toEqual({ terminal: 1, connection: 1 });

    await clickMaster(page, 671, 401); // monitor power button
    await expect(page.locator('#crt-power-led')).toHaveAttribute('data-power-state', 'standby');
    expect(await counts(page)).toEqual({ terminal: 1, connection: 1 });
  });

  test('touch tap on the handset fires one connection event', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 576 }, hasTouch: true });
    const page = await ctx.newPage();
    await openHarness(page);
    const p = await at(page, 930, 320);
    await page.touchscreen.tap(p.x, p.y);
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.connectionEvents)).toEqual([{ hotspot: 'telephone', input: 'pointer' }]);
    expect((await counts(page)).terminal).toBe(0);
    await ctx.close();
  });

  test('focus order power -> keyboard -> telephone; Enter and Space fire once each; ring only on the focused hotspot', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 576 });
    await openHarness(page);
    const tel = page.getByRole('button', { name: 'Inspect telephone connection' });
    await expect(tel).toHaveCount(1);
    const stroke = (id) => page.evaluate((i) => getComputedStyle(document.getElementById(i)).stroke, id);
    expect(await stroke('telephone-shape')).toBe('none');

    await page.keyboard.press('Tab');
    await expect(page.locator('#crt-power-button')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: "Open Buddy's terminal" })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(tel).toBeFocused();
    expect(await stroke('telephone-shape')).not.toBe('none');
    expect(await stroke('keyboard-shape')).toBe('none');

    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.connectionEvents)).toEqual([
      { hotspot: 'telephone', input: 'keyboard' },
      { hotspot: 'telephone', input: 'keyboard' },
    ]);
    expect((await counts(page)).terminal).toBe(0);
    await expect(page.locator('#harness-event-log')).toContainText('buddy:connection-requested');
  });

  test('reduced motion removes the telephone focus transition', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await openHarness(page);
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('telephone-shape')).transitionDuration)).toBe('0s');
    await ctx.close();
  });
});
