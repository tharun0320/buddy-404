// Stage 2 production capture: drives the real /404 page through every story scene.
// Usage: preview on :4040, then `node references/analysis/stage2/stage2-capture.mjs`
import { chromium } from '@playwright/test';

const out = 'references/analysis/stage2/';
const base = 'http://127.0.0.1:4040';
const browser = await chromium.launch({ channel: 'msedge' });

async function session({ width, height, reduced = false, path = '/pricng' }) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(base + path);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(1000); // wake
  return { ctx, page };
}
const scene = (page) => page.evaluate(() => window.BUDDY_STORY.getState().scene);
async function settle(page) {
  // finish any typing line, let CSS fades and lighting transitions end (real time)
  if (await page.locator('[data-talk-trigger]').isVisible() && await page.evaluate(() => window.BUDDY_STAGE1.speaking)) await page.locator('[data-talk-trigger]').click();
  else if (await page.locator('[data-talk-trigger]').isHidden()) await page.clock.runFor(3000); // a line without a choice types out on its own
  await page.waitForTimeout(900);
}
async function next(page) {
  const s = await page.evaluate(() => window.BUDDY_STORY.getState());
  if (s.interruptReady) await page.clock.runFor(21_000);
  else { await page.clock.runFor(700); await page.locator('[data-talk-trigger]').click(); }
  await settle(page);
}
async function to(page, target, beat = 0) {
  for (let i = 0; i < 40; i++) {
    const s = await page.evaluate(() => window.BUDDY_STORY.getState());
    if (s.scene === target && s.beat === beat) return;
    await next(page);
  }
  throw new Error('could not reach ' + target);
}
const shot = (page, name) => page.screenshot({ path: out + name });

// Desktop sequence at the default 1366x768 desktop
{
  const { ctx, page } = await session({ width: 1366, height: 768 });
  await shot(page, '01-opening.png');
  const steps = [
    ['conversation', 0, '02-conversation.png'],
    ['conversation', 4, '03a-cut-off-line.png'],
    ['disturbance', 0, '03-disturbance.png'],
    ['evergreen', 0, '04-evergreen.png'],
    ['fabricated', 0, '05-fabricated.png'],
    ['warning', 0, '06-warning.png'],
    ['removal', 0, '07-removal-log.png'],
    ['removal', 1, '07b-removal-buddy.png'],
    ['confession', 1, '08-confession.png'],
    ['decision', 0, '09-decision.png'],
  ];
  for (const [s, b, name] of steps) { await to(page, s, b); await shot(page, name); }
  await page.clock.runFor(700);
  await page.getByRole('button', { name: 'Help Buddy' }).click();
  await settle(page);
  await shot(page, '10-rescue-ready.png');
  await ctx.close();
}
// Owner's laptop and a large desktop on the fabricated page
for (const [w, h] of [[1917, 918], [1920, 1080]]) {
  const { ctx, page } = await session({ width: w, height: h });
  await to(page, 'fabricated');
  await shot(page, `05-fabricated-${w}x${h}.png`);
  await to(page, 'decision');
  await shot(page, `09-decision-${w}x${h}.png`);
  await ctx.close();
}
// Mobile
for (const [w, h] of [[360, 740], [390, 844], [320, 568]]) {
  const { ctx, page } = await session({ width: w, height: h });
  await to(page, 'conversation');
  await shot(page, `11-mobile-${w}-conversation.png`);
  await to(page, 'fabricated');
  await page.screenshot({ path: out + `11-mobile-${w}-fabricated.png`, fullPage: true });
  await to(page, 'decision');
  await page.screenshot({ path: out + `11-mobile-${w}-decision.png`, fullPage: true });
  await ctx.close();
}
// Reduced motion
{
  const { ctx, page } = await session({ width: 1366, height: 768, reduced: true });
  await to(page, 'evergreen');
  await shot(page, '12-reduced-motion-evergreen.png');
  await to(page, 'removal', 1);
  await shot(page, '12-reduced-motion-removal.png');
  await ctx.close();
}
// Arbitrary route fabricated result
{
  const { ctx, page } = await session({ width: 1366, height: 768, path: '/nope' });
  await to(page, 'fabricated');
  await shot(page, '05b-fabricated-nope.png');
  await ctx.close();
}
await browser.close();
console.log('captured');
