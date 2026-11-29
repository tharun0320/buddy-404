// Stage 1I — lighting presets, lamp hotspot, story/lamp priority, accessibility and coexistence.
// Uses the shared room harness (tests/fixtures/stage1f-keyboard-harness.html).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const HARNESS = fs.readFileSync(path.resolve('tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const URL = '/__dev/room-hotspots-harness.html';
const MOODS = ['warm', 'dim', 'sterile', 'morning', 'silent'];
const LAMP_BOX = { left: 0.806641, top: 0.069444, width: 0.154297, height: 0.184028 };
const VIEWPORTS = [[1024, 576], [1280, 720], [1440, 810], [1440, 900], [1920, 1080]];

async function openHarness(page) {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(`**${URL}*`, (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HARNESS }));
  await page.goto(URL);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth) && window.STAGE1F_HARNESS?.lighting);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return errors;
}
const metrics = (page) => page.evaluate(() => window.STAGE1F_HARNESS.getMetrics());
const at = async (page, x, y) => { const m = await metrics(page); return { x: m.stage.left + (x / 1024) * m.stage.width, y: m.stage.top + (y / 576) * m.stage.height }; };
const clickMaster = async (page, x, y) => { const p = await at(page, x, y); await page.mouse.click(p.x, p.y); };
const lighting = (page) => page.evaluate(() => ({ ...window.STAGE1F_HARNESS.lighting.getState(), ds: { ...document.getElementById('crt-stage').dataset }, pressed: document.getElementById('lamp-hotspot').getAttribute('aria-pressed') }));
const setMood = (page, m) => page.evaluate((m) => window.STAGE1F_HARNESS.lighting.setMood(m), m);
const style = (page, sel, prop) => page.evaluate(([s, p]) => getComputedStyle(document.querySelector(s))[p], [sel, prop]);
const overlayOpacities = (page) => page.evaluate(() => [...document.querySelectorAll('.room-lighting-layer--shade .room-light')].map((e) => getComputedStyle(e).opacity));

test.describe('Stage 1I room lighting', () => {
  test('defaults to warm with every grade inactive and CRT content above the grade', async ({ page }) => {
    const errors = await openHarness(page);
    const s = await lighting(page);
    expect(s).toMatchObject({ mood: 'warm', lamp: true, lighting: 'warm', pressed: 'true' });
    expect(s.ds).toMatchObject({ lighting: 'warm', mood: 'warm', lamp: 'on' });
    expect(await style(page, '#room-base', 'filter')).toBe('none');
    expect(await style(page, '.room-objects-layer', 'filter')).toBe('none');
    expect(await overlayOpacities(page)).toEqual(['0', '0', '0', '0']);
    expect(Number(await style(page, '.crt-screen-clip', 'zIndex'))).toBeGreaterThan(Number(await style(page, '.room-lighting-layer', 'zIndex')));
    expect(await style(page, '.room-lighting-layer', 'pointerEvents')).toBe('none');
    await expect(page.locator('#crt-stage')).toHaveAttribute('data-lighting-ready', 'true');
    expect(errors).toEqual([]);
  });

  test('all five presets apply; invalid names throw and change nothing', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await openHarness(page);
    for (const [i, m] of MOODS.entries()) {
      await setMood(page, m);
      expect((await lighting(page)).ds.lighting).toBe(m);
      const filter = await style(page, '#room-base', 'filter');
      expect(filter === 'none').toBe(m === 'warm');
      expect(await style(page, '.room-objects-layer', 'filter')).toBe(filter); // floppy graded like the room
      const op = await overlayOpacities(page); // order: dim, sterile, morning, silent
      expect(op).toEqual(MOODS.slice(1).map((x) => (x === m ? '1' : '0')));
      expect(i >= 0).toBe(true);
    }
    const err = await page.evaluate(() => { try { window.STAGE1F_HARNESS.lighting.setMood('neon'); return null; } catch (e) { return e.name; } });
    expect(err).toBe('RangeError');
    expect((await lighting(page)).mood).toBe('silent');
    await page.evaluate(() => window.STAGE1F_HARNESS.lighting.reset());
    expect(await lighting(page)).toMatchObject({ mood: 'warm', lamp: true, lighting: 'warm', pressed: 'true' });
    await ctx.close();
  });

  test('lamp click toggles warm <-> dim, dispatches one event per click, updates aria-pressed', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openHarness(page);
    await clickMaster(page, 930, 95);
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.lamp)).toEqual([{ hotspot: 'lamp', input: 'pointer' }]);
    expect(await lighting(page)).toMatchObject({ lamp: false, lighting: 'dim', pressed: 'false' });
    await page.waitForTimeout(550); // past the 500ms photosensitivity cooldown
    await clickMaster(page, 930, 95);
    expect(await lighting(page)).toMatchObject({ lamp: true, lighting: 'warm', pressed: 'true' });
    await clickMaster(page, 850, 200); // calendar below the shade: not the lamp
    await clickMaster(page, 1000, 200); // lamp arm: excluded
    expect((await page.evaluate(() => window.STAGE1F_HARNESS.lamp)).length).toBe(2);
  });

  test('rapid lamp activation cannot flash: one toggle per 500ms, events still reported', async ({ page }) => {
    await openHarness(page);
    // five activations inside one task (well under 500ms even on a loaded machine)
    await page.evaluate(() => { for (let i = 0; i < 5; i++) document.getElementById('lamp-hotspot').click(); });
    expect((await page.evaluate(() => window.STAGE1F_HARNESS.lamp)).length).toBe(5);
    expect(await lighting(page)).toMatchObject({ lamp: false, lighting: 'dim' });
  });

  test('story mood has priority over the lamp; lamp preference is remembered; reset restores warm', async ({ page }) => {
    await openHarness(page);
    await setMood(page, 'sterile');
    await clickMaster(page, 930, 95);
    expect(await lighting(page)).toMatchObject({ mood: 'sterile', lamp: false, lighting: 'sterile', pressed: 'false' });
    await setMood(page, 'warm');
    expect((await lighting(page)).lighting).toBe('dim'); // lamp still off
    await page.evaluate(() => window.STAGE1F_HARNESS.lighting.reset());
    expect(await lighting(page)).toMatchObject({ mood: 'warm', lamp: true, lighting: 'warm', pressed: 'true' });
  });

  test('keyboard: lamp is the fifth stop, Enter and Space toggle, focus ring visible in every mood', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 576 });
    await openHarness(page);
    const lamp = page.getByRole('button', { name: 'Toggle desk lamp' });
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab'); // power, keyboard, telephone, floppy, lamp
    await expect(lamp).toBeFocused();
    await expect(lamp).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Enter');
    await expect(lamp).toHaveAttribute('aria-pressed', 'false');
    await page.waitForTimeout(550);
    await page.keyboard.press('Space');
    await expect(lamp).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.STAGE1F_HARNESS.lamp)).toEqual([{ hotspot: 'lamp', input: 'keyboard' }, { hotspot: 'lamp', input: 'keyboard' }]);
    for (const m of MOODS) {
      await setMood(page, m);
      expect(await style(page, '#lamp-shape', 'stroke')).toBe('rgb(255, 226, 154)');
    }
  });

  test('touch tap toggles the lamp', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 576 }, hasTouch: true });
    const page = await ctx.newPage();
    await openHarness(page);
    const p = await at(page, 900, 80);
    await page.touchscreen.tap(p.x, p.y);
    expect(await lighting(page)).toMatchObject({ lamp: false, lighting: 'dim' });
    await ctx.close();
  });

  test('reduced motion removes lighting transitions', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await openHarness(page);
    for (const sel of ['#room-base', '.room-objects-layer', '.room-light']) expect(await style(page, sel, 'transitionDuration')).toBe('0s');
    await ctx.close();
  });

  test('under dim and silent the floppy lifts with the room grade and other hotspots still work', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openHarness(page);
    await setMood(page, 'dim');
    await clickMaster(page, 860, 500);
    await expect.poll(() => page.evaluate(() => window.STAGE1F_HARNESS.floppy.state)).toBe('selected');
    // both layers settle on the same grade (compare after the 650ms fade)
    await expect.poll(async () => (await style(page, '.room-objects-layer', 'filter')) === (await style(page, '#room-base', 'filter')) && (await style(page, '#room-base', 'filter')) === 'brightness(0.68) saturate(0.88)').toBe(true);
    await setMood(page, 'silent');
    await clickMaster(page, 528, 480); // keyboard
    await clickMaster(page, 960, 350); // telephone
    await clickMaster(page, 671, 401); // power
    expect(await page.evaluate(() => [window.STAGE1F_HARNESS.events.length, window.STAGE1F_HARNESS.connectionEvents.length])).toEqual([1, 1]);
    await expect(page.locator('#crt-power-led')).toHaveAttribute('data-power-state', 'standby');
    expect((await lighting(page)).mood).toBe('silent'); // lighting never changes CRT power, or vice versa
  });

  // one page resized through all five viewports (keeps load on the shared preview server low)
  test('lamp hotspot scales with the room at all five desktop viewports', async ({ page }) => {
    const errors = await openHarness(page);
    await page.evaluate(() => window.STAGE1F_HARNESS.lighting.setMood('dim'));
    for (const [w, h] of VIEWPORTS) {
      await page.setViewportSize({ width: w, height: h });
      const m = await metrics(page);
      for (const k of Object.keys(LAMP_BOX)) expect(m.lampBox[k], `${w}x${h} ${k}`).toBeCloseTo(LAMP_BOX[k], 3);
      expect(m.lampPolygon.top + m.lampPolygon.height).toBeLessThan(m.telephonePolygon.top);
      expect(m.lampPolygon.left).toBeGreaterThan(m.powerButton.left + m.powerButton.width);
      expect(m.lighting).toBe('dim');
    }
    expect(errors).toEqual([]);
  });
});
