// Stage 1M.1 — full-bleed desktop camera: cover-style framing with an essential band that is never cropped.
import { test, expect } from '@playwright/test';

const BAND = { x0: 262, x1: 983, y0: 98, y1: 532 }; // keyboard..lamp, monitor top..keyboard/floppy (master px)
const FULL = [[1024, 576], [1280, 720], [1366, 768], [1366, 650], [1920, 900], [1440, 900], [1536, 864], [1920, 1080], [1917, 918], [2560, 1440]];
const CAPPED = [[1366, 600], [1920, 820], [2560, 1080]]; // very short/wide: band cap -> centred room + room-image extension

async function measure(page) {
  return page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect().toJSON();
    const before = getComputedStyle(document.querySelector('.scene:not(.scene--controls)'), '::before');
    return {
      scene: r('.scene'), stage: r('[data-room-stage]'), controls: r('[data-room-controls]'), glass: r('.crt-screen-viewport'),
      recovery: r('.recovery'), safety: r('.safety'), power: r('.crt-hw-btn--power'), lamp: r('.room-hotspot--lamp .room-hotspot__shape'),
      backdrop: before.backgroundImage, scrollY: document.documentElement.scrollHeight > innerHeight, scrollX: document.documentElement.scrollWidth > innerWidth,
    };
  });
}
function checkBand(m) {
  const s = m.stage.width / 1024;
  expect(m.stage.width / m.stage.height).toBeCloseTo(16 / 9, 2); // never stretched
  for (const k of ['x', 'y', 'width', 'height']) expect(m.controls[k]).toBeCloseTo(m.stage[k], 1); // one shared camera
  expect(m.stage.left + BAND.x0 * s).toBeGreaterThanOrEqual(m.scene.left - 0.5);
  expect(m.stage.left + BAND.x1 * s).toBeLessThanOrEqual(m.scene.right + 0.5);
  expect(m.stage.top + BAND.y0 * s).toBeGreaterThanOrEqual(m.scene.top - 0.5);
  expect(m.stage.top + BAND.y1 * s).toBeLessThanOrEqual(m.scene.bottom + 0.5);
  expect(m.glass.left).toBeGreaterThanOrEqual(m.scene.left); // complete CRT display
  expect(m.glass.bottom).toBeLessThanOrEqual(m.scene.bottom);
  // physical controls keep their master geometry inside the camera
  expect((m.power.left - m.stage.left) / s).toBeCloseTo(665, 0);
  expect((m.power.top - m.stage.top) / s).toBeCloseTo(396, 0);
  expect((m.lamp.left - m.stage.left) / s).toBeCloseTo(826, 0);
}

test.describe('Stage 1M.1 desktop camera', () => {
  for (const [w, h] of FULL) {
    test(`${w}x${h}: room fills the width edge to edge, band intact, terminal inside the CRT, no scroll`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/pricng');
      await page.waitForFunction(() => window.BUDDY_STAGE1);
      const m = await measure(page);
      expect(m.scene.width).toBeCloseTo(w, 0);
      expect(m.stage.left).toBeLessThanOrEqual(0.5); // no side bars
      expect(m.stage.right).toBeGreaterThanOrEqual(w - 0.5);
      checkBand(m);
      expect(m.recovery.top).toBeGreaterThan(m.glass.top);
      expect(m.recovery.bottom).toBeLessThan(m.glass.bottom);
      expect(m.safety.top).toBeGreaterThanOrEqual(m.scene.bottom - 0.5);
      expect(m.safety.bottom).toBeLessThanOrEqual(h + 0.5);
      expect(m.scrollX || m.scrollY).toBe(false);
    });
  }

  for (const [w, h] of CAPPED) {
    test(`${w}x${h}: zoom capped to keep the band; sides show the room-image extension, not bars`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/pricng');
      await page.waitForFunction(() => window.BUDDY_STAGE1);
      const m = await measure(page);
      checkBand(m);
      const gap = m.stage.left - m.scene.left;
      expect(gap).toBeGreaterThan(0);
      expect(gap).toBeCloseTo(m.scene.right - m.stage.right, 0); // centred
      expect(gap).toBeLessThan(w * 0.06);
      expect(m.backdrop).toContain('/assets/artwork/room-base.webp'); // same image, no extra artwork
      expect(m.scrollX || m.scrollY).toBe(false);
    });
  }

  test("owner's 1917x918 laptop: lamp, monitor and dialogue work inside the cropped camera", async ({ page }) => {
    await page.setViewportSize({ width: 1917, height: 918 });
    await page.goto('/pricng');
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    const m = await measure(page);
    const s = m.stage.width / 1024;
    await page.mouse.click(m.stage.left + 905 * s, m.stage.top + 125 * s); // visible part of the lamp shade/bulb
    await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-lighting', 'dim');
    await page.getByRole('button', { name: 'Monitor power' }).click();
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
    await page.getByRole('button', { name: 'Monitor power' }).click();
    await expect(page.locator('#buddy-face-svg')).toHaveAttribute('data-expression', 'happy');
    await page.reload(); // fresh focus start: Home is the second Tab stop at this size
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.locator('a[data-home-link]')).toBeFocused();
  });

  test('resizing through desktop, capped and mobile cameras keeps dialogue, lighting and one controller', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/nope');
    await page.waitForFunction(() => window.BUDDY_STAGE1);
    await page.evaluate(() => { window.__ctl = window.BUDDY_STAGE1; window.__stay = 0; window.addEventListener('buddy:stay-requested', () => window.__stay++); });
    await page.locator('[data-talk-trigger]').click();
    await page.locator('[data-talk-trigger]').click(); // complete the line
    await page.getByRole('button', { name: 'Toggle desk lamp' }).click();
    const line = 'You stayed? Nobody ever stays on a 404 anymore. The pages people wrote on Evergreen are still real—stick to those.';
    for (const [w, h] of [[1917, 918], [2560, 1080], [1366, 650], [390, 844], [844, 390], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await expect(page.locator('[data-buddy-dialogue]')).toHaveText(line);
      await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-lighting', 'dim');
      const m = await measure(page);
      for (const k of ['x', 'y', 'width', 'height']) expect(m.controls[k]).toBeCloseTo(m.stage[k], 1);
      expect(m.scrollX).toBe(false);
    }
    expect(await page.evaluate(() => [window.__ctl === window.BUDDY_STAGE1, window.__stay, document.querySelectorAll('[data-buddy-face]').length])).toEqual([true, 1, 1]);
  });
});
