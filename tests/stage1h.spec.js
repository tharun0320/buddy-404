// Stage 1H — floppy: resting fidelity hooks, lift/return state machine, accessible activation, alignment.
// Uses the shared room hotspot harness (tests/fixtures/stage1f-keyboard-harness.html).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const HARNESS = fs.readFileSync(path.resolve('tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const URL = '/__dev/room-hotspots-harness.html';
const FLOPPY_BOX = { left: 0.77832, top: 0.776042, width: 0.143555, height: 0.140625 };
const PATCH_BOX = { left: 0.775391, top: 0.762153, width: 0.154297, height: 0.175347 };
const LIFT = 16 / 576;
const VIEWPORTS = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];

async function openHarness(page) {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(`**${URL}*`, (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HARNESS }));
  await page.goto(URL);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth) && window.STAGE1F_HARNESS?.floppy);
  // headless Edge's first frame after load can take ~1s; transitions only start once frames run
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return errors;
}
const metrics = (page) => page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
const at = async (page, x, y) => {
  const m = await metrics(page);
  return { x: m.stage.left + (x / 1024) * m.stage.width, y: m.stage.top + (y / 576) * m.stage.height };
};
const clickMaster = async (page, x, y) => { const p = await at(page, x, y); await page.mouse.click(p.x, p.y); };
const state = (page) => page.evaluate(() => document.getElementById('crt-stage').dataset.floppyState);
const layersVisible = (page) => page.evaluate(() => ['desk-patch-floppy', 'floppy-object'].map((id) => getComputedStyle(document.getElementById(id)).visibility));
const counts = (page) => page.evaluate(() => ({ terminal: window.STAGE1F_HARNESS.events.length, connection: window.STAGE1F_HARNESS.connectionEvents.length, floppy: window.STAGE1F_HARNESS.floppyEvents.length }));
const expectBox = (got, want, dy = 0) => {
  expect(got.left).toBeCloseTo(want.left, 3);
  expect(got.top).toBeCloseTo(want.top + dy, 3);
  expect(got.width).toBeCloseTo(want.width, 3);
  expect(got.height).toBeCloseTo(want.height, 3);
};

test.describe('Stage 1H floppy disk', () => {
  for (const [w, h] of VIEWPORTS) {
    test(`resting layers hidden and aligned to the room at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      const errors = await openHarness(page);
      const m = await metrics(page);
      expect(m.floppyState).toBe('resting');
      expect(await layersVisible(page)).toEqual(['hidden', 'hidden']);
      expectBox(m.floppyBox, FLOPPY_BOX);
      expectBox(m.floppyObject, FLOPPY_BOX);
      expectBox(m.deskPatch, PATCH_BOX);
      // patch fully covers the original floppy footprint, so no second copy can show when lifted
      expect(m.deskPatch.left).toBeLessThanOrEqual(m.floppyBox.left);
      expect(m.deskPatch.top + m.deskPatch.height).toBeGreaterThanOrEqual(m.floppyBox.top + m.floppyBox.height);
      // clear of keyboard and telephone hit areas
      expect(m.floppyPolygon.left).toBeGreaterThan(m.keyboardPolygon.left + m.keyboardPolygon.width);
      expect(m.floppyPolygon.top).toBeGreaterThan(m.telephonePolygon.top + m.telephonePolygon.height);
      expect(errors).toEqual([]);
    });
  }

  test('pointer: lift then return, one event per click, layers switch together', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const errors = await openHarness(page);
    await clickMaster(page, 860, 500); // label
    expect(await state(page)).toBe('lifting');
    expect(await layersVisible(page)).toEqual(['visible', 'visible']);
    await expect.poll(() => state(page)).toBe('selected');
    const m = await metrics(page);
    expectBox(m.floppyObject, FLOPPY_BOX, -LIFT);
    expectBox(m.floppyBox, FLOPPY_BOX, -LIFT); // hit area follows the disk

    await clickMaster(page, 860, 484); // the lifted disk
    expect(await state(page)).toBe('returning');
    await expect.poll(() => state(page)).toBe('resting');
    expect(await layersVisible(page)).toEqual(['hidden', 'hidden']);
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.floppyEvents)).toEqual([
      { hotspot: 'floppy', input: 'pointer' }, { hotspot: 'floppy', input: 'pointer' },
    ]);
    expect(await counts(page)).toEqual({ terminal: 0, connection: 0, floppy: 2 });
    expect(errors).toEqual([]);
  });

  test('rapid repeated activation cannot corrupt state; release() cancels a lift deterministically', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 576 });
    await openHarness(page);
    const p = await at(page, 860, 500);
    await page.mouse.click(p.x, p.y);
    await page.mouse.click(p.x, p.y);
    await page.mouse.click(p.x, p.y);
    expect((await counts(page)).floppy).toBe(3); // every deliberate activation still reports once
    await expect.poll(() => state(page)).toBe('selected'); // extra clicks during the lift were ignored

    await page.evaluate(() => window.STAGE1F_HARNESS.floppy.release());
    await page.evaluate(() => window.STAGE1F_HARNESS.floppy.lift()); // ignored while returning
    await expect.poll(() => state(page)).toBe('resting');

    await page.evaluate(() => window.STAGE1F_HARNESS.floppy.lift());
    await page.evaluate(() => window.STAGE1F_HARNESS.floppy.release()); // cancel mid-lift
    expect(await state(page)).toBe('returning');
    await expect.poll(() => state(page)).toBe('resting');
    expect(await layersVisible(page)).toEqual(['hidden', 'hidden']);
  });

  test('touch tap lifts the disk', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 576 }, hasTouch: true });
    const page = await ctx.newPage();
    await openHarness(page);
    const p = await at(page, 880, 495);
    await page.touchscreen.tap(p.x, p.y);
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.floppyEvents)).toEqual([{ hotspot: 'floppy', input: 'pointer' }]);
    await expect.poll(() => state(page)).toBe('selected');
    await ctx.close();
  });

  test('focus alone does not select; Enter lifts, Space returns; focus order ends on the floppy', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 576 });
    await openHarness(page);
    const floppy = page.getByRole('button', { name: "Select Buddy's backup disk" });
    await expect(floppy).toHaveCount(1);
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab'); // power, keyboard, telephone, floppy
    await expect(floppy).toBeFocused();
    expect(await state(page)).toBe('resting');
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('floppy-shape')).stroke)).not.toBe('none');

    await page.keyboard.press('Enter');
    await expect.poll(() => state(page)).toBe('selected');
    await page.keyboard.press('Space');
    await expect.poll(() => state(page)).toBe('resting');
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.floppyEvents)).toEqual([
      { hotspot: 'floppy', input: 'keyboard' }, { hotspot: 'floppy', input: 'keyboard' },
    ]);
    expect(await counts(page)).toEqual({ terminal: 0, connection: 0, floppy: 2 });
  });

  test('reduced motion switches states immediately with no transitions', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 576 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await openHarness(page);
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('floppy-object')).transitionDuration)).toBe('0s');
    await clickMaster(page, 860, 500);
    expect(await state(page)).toBe('selected');
    expectBox((await metrics(page)).floppyObject, FLOPPY_BOX, -LIFT);
    await clickMaster(page, 860, 484);
    expect(await state(page)).toBe('resting');
    expect(await layersVisible(page)).toEqual(['hidden', 'hidden']);
    await ctx.close();
  });

  test('adjacent hotspots do not move the floppy; resize while lifted keeps alignment', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 810 });
    await openHarness(page);
    for (const [x, y] of [[528, 480], [960, 350], [671, 401], [800, 390], [990, 440]]) await clickMaster(page, x, y); // keyboard, telephone, power, mug, cases
    expect(await state(page)).toBe('resting');
    expect(await counts(page)).toEqual({ terminal: 1, connection: 1, floppy: 0 });

    await clickMaster(page, 860, 500);
    await expect.poll(() => state(page)).toBe('selected');
    await page.setViewportSize({ width: 1920, height: 1080 });
    // settles to the exact lifted anchor at the new size (any in-flight motion finishes within the 260ms transition)
    await expect.poll(async () => (await metrics(page)).floppyObject.top, { timeout: 2000 }).toBeCloseTo(FLOPPY_BOX.top - LIFT, 3);
    expectBox((await metrics(page)).floppyObject, FLOPPY_BOX, -LIFT);
    await page.evaluate(() => window.STAGE1F_HARNESS.floppy.release());
    await expect.poll(() => state(page)).toBe('resting');
    expectBox((await metrics(page)).floppyObject, FLOPPY_BOX);
  });
});
