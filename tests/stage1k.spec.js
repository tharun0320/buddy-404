// Stage 1K — Buddy character controller, face component, dialogue renderer, and the wake-timer race.
// Time-sensitive tests use Playwright's fake clock, paused before navigation, so no timer can fire
// until the test advances time: the original race is reproduced deterministically.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const HARNESS = fs.readFileSync(path.resolve('tests/fixtures/stage1f-keyboard-harness.html'), 'utf8');
const URL = '/__dev/room-hotspots-harness.html';
const EXPRESSIONS = ['asleep', 'waking', 'neutral', 'curious', 'happy', 'worried', 'corrupted', 'relieved'];
const T0 = new Date('2026-11-30T10:00:00Z');

async function pausedClock(page) {
  await page.clock.install({ time: T0 });
  await page.clock.pauseAt(new Date(T0.getTime() + 1000)); // time stands still until runFor()
}
async function openBuddy(page, query = '?buddy=1') {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(`**${URL}*`, (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HARNESS }));
  await page.goto(URL + query);
  await page.waitForFunction(() => window.STAGE1F_HARNESS?.buddy);
  return errors;
}
const B = (page, fn, arg) => page.evaluate(fn, arg);
const expr = (page) => page.locator('#buddy-face').getAttribute('data-expression');
const visibleGroups = (page) => page.evaluate(() => [...document.querySelectorAll('#buddy-face .expr')].filter((g) => getComputedStyle(g).display !== 'none').map((g) => g.getAttribute('class')));

test.describe('Stage 1K production race regression (legacy 404 page, paused clock)', () => {
  test('explicit expressions are never overwritten by the opening wake timers', async ({ page }) => {
    await pausedClock(page);
    await page.goto('/pricng');
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'asleep'); // wake pending
    await B(page, () => window.BUDDY_STAGE1.setExpression('neutral'));
    await page.clock.runFor(2000); // both wake callbacks (280 ms, 820 ms) are now due
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'neutral'); // old bug: "happy" (line 62)
  });

  test('"asleep" set during the wake survives the 280 ms "waking" callback', async ({ page }) => {
    await pausedClock(page);
    await page.goto('/pricng');
    await B(page, () => window.BUDDY_STAGE1.setExpression('waking'));
    await B(page, () => window.BUDDY_STAGE1.setExpression('asleep'));
    await page.clock.runFor(300);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'asleep'); // old bug: "waking" (line 63)
    await page.clock.runFor(1000);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'asleep');
  });

  test('without interference the wake still completes, and Home is usable throughout', async ({ page }) => {
    await pausedClock(page);
    await page.goto('/pricng');
    await expect(page.locator('a[data-home-link]')).toBeVisible(); // available before any animation finishes
    await page.clock.runFor(300);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'waking');
    await page.clock.runFor(600);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'happy'); // /pricng has a route match
  });
});

test.describe('Stage 1K Buddy component in the real CRT', () => {
  test('canonical happy face, master placement, all eight expressions', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 576 });
    const errors = await openBuddy(page);
    expect(await expr(page)).toBe('happy');
    const box = await page.locator('#buddy-face').boundingBox();
    expect([box.x, box.y, box.width, box.height].map(Math.round)).toEqual([440, 168, 148, 100]); // viewBox 440,168 148x100
    await expect(page.locator('h1')).toHaveText("404: DON'T SAVE ME");
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText("The page you're looking for isn't here.");
    for (const name of EXPRESSIONS) {
      await B(page, (n) => window.STAGE1F_HARNESS.buddy.setExpression(n), name);
      expect(await expr(page)).toBe(name);
      expect(await visibleGroups(page)).toEqual([`expr expr-${name}`]);
    }
    expect(await B(page, () => { try { window.STAGE1F_HARNESS.buddy.setExpression('smirk'); return 'no'; } catch (e) { return e.name; } })).toBe('RangeError');
    expect(await page.locator('#buddy-face').getAttribute('aria-hidden')).toBe('true');
    expect(errors).toEqual([]);
  });

  test('wake sequence, sleep during wake, rapid changes, glitch restore', async ({ page }) => {
    await pausedClock(page);
    await openBuddy(page);
    await B(page, () => window.STAGE1F_HARNESS.buddy.wake({ to: 'happy' }));
    expect(await expr(page)).toBe('asleep');
    await page.clock.runFor(300); expect(await expr(page)).toBe('waking');
    await page.clock.runFor(600); expect(await expr(page)).toBe('happy');

    await B(page, () => { const b = window.STAGE1F_HARNESS.buddy; b.wake(); b.sleep(); });
    await page.clock.runFor(2000); expect(await expr(page)).toBe('asleep');

    await B(page, (names) => { const b = window.STAGE1F_HARNESS.buddy; b.wake(); for (const n of names) b.setExpression(n); }, EXPRESSIONS);
    await page.clock.runFor(2000); expect(await expr(page)).toBe('relieved');

    await B(page, () => window.STAGE1F_HARNESS.buddy.glitch(900));
    expect(await expr(page)).toBe('corrupted');
    await page.clock.runFor(1000); expect(await expr(page)).toBe('relieved');
    await B(page, () => { const b = window.STAGE1F_HARNESS.buddy; b.glitch(900); b.setExpression('worried'); });
    await page.clock.runFor(1000); expect(await expr(page)).toBe('worried'); // newer command wins over the restore
  });

  test('reset and destroy cancel pending work; duplicate init returns the same controller', async ({ page }) => {
    await pausedClock(page);
    await openBuddy(page);
    expect(await B(page, () => window.STAGE1F_HARNESS.mountBuddy() === window.STAGE1F_HARNESS.buddy)).toBe(true);
    await B(page, () => { const b = window.STAGE1F_HARNESS.buddy; b.wake({ to: 'curious' }); b.speak('Looks like you’ve taken a wrong turn.'); b.reset(); });
    await page.clock.runFor(2000);
    expect(await expr(page)).toBe('happy');
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText("The page you're looking for isn't here.");

    await B(page, () => { const b = window.STAGE1F_HARNESS.buddy; b.wake({ to: 'curious' }); b.destroy(); });
    expect(await B(page, () => window.STAGE1F_HARNESS.buddy.pendingTimers)).toBe(0);
    await page.clock.runFor(2000);
    expect(await expr(page)).toBe('asleep'); // no stale callback ran after destroy
    // re-initialisation after destroy gives a fresh, working controller
    expect(await B(page, () => { const old = window.STAGE1F_HARNESS.buddy; const b = window.STAGE1F_HARNESS.mountBuddy(); b.setExpression('neutral'); return b !== old; })).toBe(true);
    expect(await expr(page)).toBe('neutral');
  });

  test('dialogue: replacement, instant completion, single live announcement, safe text', async ({ page }) => {
    await pausedClock(page);
    await openBuddy(page);
    await B(page, () => {
      const b = window.STAGE1F_HARNESS.buddy;
      window.__r = [];
      b.speak('Oh! There you are. Sorry… I mean, hello! A new visitor?', { expression: 'curious' }).then((r) => window.__r.push(r));
      b.speak('The pages people wrote are still real. Stick to those.', { expression: 'relieved' }).then((r) => window.__r.push(r));
    });
    expect(await page.locator('#buddy-face').getAttribute('class')).toContain('is-speaking');
    await page.clock.runFor(5000);
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText('The pages people wrote are still real. Stick to those.');
    await expect(page.locator('[data-buddy-live]')).toHaveText('The pages people wrote are still real. Stick to those.');
    expect(await B(page, () => window.__r)).toEqual(['replaced', 'done']);
    expect(await expr(page)).toBe('relieved');
    expect(await page.locator('#buddy-face').getAttribute('class')).not.toContain('is-speaking');

    await B(page, () => { window.STAGE1F_HARNESS.buddy.speak('Looks like you’ve taken a wrong turn. Let me find you a real way home.'); window.STAGE1F_HARNESS.buddy.stopSpeaking(); });
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText('Looks like you’ve taken a wrong turn. Let me find you a real way home.');

    const hostile = '<img src=x onerror="window.__pwned=1">';
    await B(page, (t) => window.STAGE1F_HARNESS.buddy.speak(t, { typewriter: false }), hostile);
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText(hostile);
    expect(await page.locator('[data-buddy-dialogue] img').count()).toBe(0);
    expect(await B(page, () => window.__pwned)).toBeUndefined();
  });

  test('reduced motion: immediate wake and text, no character animation', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await openBuddy(page, '?buddy=1&wake=1');
    expect(await expr(page)).toBe('happy');
    await B(page, () => window.STAGE1F_HARNESS.buddy.speak('The pages people wrote are still real. Stick to those.'));
    await expect(page.locator('[data-buddy-dialogue]')).toHaveText('The pages people wrote are still real. Stick to those.');
    expect(await page.locator('#buddy-face').getAttribute('class')).not.toContain('is-speaking');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.buddy-display__cursor')).animationName)).toBe('none');
    await B(page, () => window.STAGE1F_HARNESS.buddy.blink());
    expect(await page.locator('#buddy-face').getAttribute('class')).not.toContain('is-blinking');
    await ctx.close();
  });

  test('blink is short and the room hotspots keep working with Buddy on screen', async ({ page }) => {
    await pausedClock(page);
    await page.setViewportSize({ width: 1024, height: 576 });
    await openBuddy(page);
    await B(page, () => window.STAGE1F_HARNESS.buddy.blink());
    expect(await page.locator('#buddy-face').getAttribute('class')).toContain('is-blinking');
    await page.clock.runFor(200);
    expect(await page.locator('#buddy-face').getAttribute('class')).not.toContain('is-blinking');
    await page.mouse.click(528, 480); // keyboard hotspot below the CRT
    await page.mouse.click(671, 401); // CRT power button
    expect(await B(page, () => window.STAGE1F_HARNESS.events)).toEqual([{ hotspot: 'keyboard', input: 'pointer' }]);
    await expect(page.locator('#crt-power-led')).toHaveAttribute('data-power-state', 'standby');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.buddy-display')).pointerEvents)).toBe('none');
  });
});
