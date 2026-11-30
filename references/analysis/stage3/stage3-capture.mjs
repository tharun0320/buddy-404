// Stage 3 production capture: drives the real 404 page through the rescue, REASON.TXT and endings.
// Usage: preview on :4040, then `node references/analysis/stage3/stage3-capture.mjs`
import { chromium } from '@playwright/test';

const out = 'references/analysis/stage3/';
const base = 'http://127.0.0.1:4040';
const browser = await chromium.launch({ channel: 'msedge' });

async function session(width, height, path = '/pricng?fresh') {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(base + path);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(1000);
  return { ctx, page };
}
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const talk = (page) => page.locator('[data-talk-trigger]');
async function settle(page) {
  if (await talk(page).isVisible() && await page.evaluate(() => window.BUDDY_STAGE1.speaking)) await talk(page).click();
  await page.waitForTimeout(900); // CSS fades, floppy lift and lighting (real time)
}
async function to(page, scene, beat = 0) {
  for (let i = 0; i < 60; i++) {
    const s = await state(page);
    if (s.scene === scene && s.beat === beat) return settle(page);
    if (s.interruptReady) await page.clock.runFor(21_000);
    else { await page.clock.runFor(700); await talk(page).click(); }
    await settle(page);
  }
  throw new Error('could not reach ' + scene);
}
async function choose(page, ids) {
  for (const box of await page.locator('.bk-row input').all()) {
    if ((await box.isChecked()) !== ids.includes(await box.getAttribute('value'))) await box.click();
  }
}
async function finish(page, ids) {
  await to(page, 'backup');
  await choose(page, ids);
  await page.locator('.bk-write').click();
  await page.clock.runFor(5000);
  await page.clock.runFor(700);
  await talk(page).click(); // REASON.TXT
  await page.clock.runFor(700);
  await talk(page).click(); // ending
  await page.clock.runFor(1500);
  await settle(page);
}
const shot = (page, name, fullPage = false) => page.screenshot({ path: out + name, fullPage });

// Owner's laptop: the full rescue
{
  const { ctx, page } = await session(1917, 918);
  await to(page, 'rescue', 1);
  await shot(page, '01-buddy-asks-for-floppy.png');
  await page.getByRole('button', { name: "Select Buddy's backup disk" }).click();
  await settle(page);
  await shot(page, '02-floppy-selected-utility.png');
  await page.getByRole('button', { name: 'View FIRST_OWNER.BMP' }).click();
  await shot(page, '03-file-preview.png');
  await page.getByRole('button', { name: 'BACK TO FILES' }).click();
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  await shot(page, '04-valid-selection.png');
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP']);
  await shot(page, '05-overflow.png');
  await choose(page, ['FIRST_OWNER.BMP', 'FIRST_BOOT.LOG', 'JOKES.TXT']);
  await shot(page, '06-missing-personality.png');
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'DIALUP.WAV']);
  await page.locator('.bk-write').click();
  await page.clock.runFor(460);
  await shot(page, '07-backup-progress.png');
  await page.clock.runFor(2000);
  await page.clock.runFor(700);
  await talk(page).click();
  await settle(page);
  await shot(page, '08-reason-txt.png');
  await page.clock.runFor(700);
  await talk(page).click();
  await page.clock.runFor(1500);
  await settle(page);
  await shot(page, '09-ending-b.png');
  await page.goto(base + '/pricng');
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.runFor(1500);
  await settle(page);
  await shot(page, '13-returning-b.png');
  await ctx.close();
}
for (const [ids, name, returning] of [
  [['PERSONALITY.SYS', 'FIRST_OWNER.BMP', 'FIRST_BOOT.LOG'], '10-ending-c.png', '13-returning-c.png'],
  [['FIRST_OWNER.BMP', 'FIRST_BOOT.LOG', 'DIALUP.WAV', 'JOKES.TXT'], '11-ending-d.png', '13-returning-d.png'],
]) {
  const { ctx, page } = await session(1917, 918);
  await finish(page, ids);
  await shot(page, name);
  await page.goto(base + '/pricng');
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.runFor(1500);
  await settle(page);
  await shot(page, returning);
  await ctx.close();
}
{ // Ending A: an explicit departure during the attack, then the next missing URL
  const { ctx, page } = await session(1917, 918);
  await to(page, 'decision');
  await page.getByRole('link', { name: 'Return home' }).click();
  await page.waitForURL(base + '/');
  await page.goto(base + '/pricng');
  await page.waitForFunction(() => window.BUDDY_STORY);
  await settle(page);
  await shot(page, '12-ending-a-returning.png');
  await ctx.close();
}
// Default desktop and mobile
{
  const { ctx, page } = await session(1366, 768);
  await to(page, 'backup');
  await choose(page, ['PERSONALITY.SYS', 'JOKES.TXT']);
  await shot(page, '14-utility-1366.png');
  await ctx.close();
}
for (const [w, h] of [[360, 740], [390, 844]]) {
  const { ctx, page } = await session(w, h);
  await to(page, 'rescue', 1);
  await shot(page, `15-mobile-${w}-floppy.png`, true);
  await page.locator('[data-room-control="floppy"]').click();
  await settle(page);
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT', 'FIRST_OWNER.BMP']);
  await shot(page, `15-mobile-${w}-utility-overflow.png`, true);
  await choose(page, ['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
  await page.locator('.bk-write').click();
  await page.clock.runFor(5000);
  await page.clock.runFor(700);
  await talk(page).click();
  await settle(page);
  await shot(page, `15-mobile-${w}-reason.png`, true);
  await page.clock.runFor(700);
  await talk(page).click();
  await page.clock.runFor(1500);
  await settle(page);
  await shot(page, `15-mobile-${w}-ending-b.png`, true);
  await ctx.close();
}
await browser.close();
console.log('captured');
