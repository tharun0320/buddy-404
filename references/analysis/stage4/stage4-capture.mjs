// Stage 4 production capture. Usage: preview on :4040, then `node references/analysis/stage4/stage4-capture.mjs`
import { chromium } from '@playwright/test';

const out = 'references/analysis/stage4/';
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
  await page.waitForTimeout(800);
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
async function terminal(page, commands) {
  for (const c of commands) { await page.getByLabel('Terminal command').fill(c); await page.keyboard.press('Enter'); }
}
const shot = (page, name, fullPage = false) => page.screenshot({ path: out + name, fullPage });

{ // owner's laptop: sound card, terminal, telephone, recovered log
  const { ctx, page } = await session(1917, 918);
  await page.getByRole('button', { name: 'Buddy Sound Card' }).click();
  await shot(page, '01-sound-card-on-1917.png');
  await page.getByRole('button', { name: 'Buddy Sound Card' }).click();
  await page.getByRole('button', { name: "Open Buddy's terminal" }).click();
  await terminal(page, ['help', 'status']);
  await shot(page, '02-terminal-1917.png');
  await page.keyboard.press('Escape');
  await to(page, 'rescue', 1);
  await page.getByRole('button', { name: 'Inspect telephone connection' }).click();
  await shot(page, '05-telephone-inspection-1917.png');
  await page.getByRole('button', { name: 'Disconnect Evergreen line' }).click();
  await shot(page, '05b-telephone-disconnected-1917.png');
  await page.keyboard.press('Escape');
  await to(page, 'backup');
  for (const id of ['PERSONALITY.SYS', 'VISITOR_0404.DAT']) await page.locator(`input[value="${id}"]`).check();
  await page.locator('.bk-write').click();
  await page.reload(); // interrupted before REASON.TXT
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.runFor(1500);
  await settle(page);
  await shot(page, '06-returning-unread-reason-1917.png');
  await talk(page).click();
  await settle(page);
  await shot(page, '06b-recovered-reason-1917.png');
  await ctx.close();
}
for (const [locale, w, h] of [['ta', 1917, 918], ['hi', 1917, 918], ['ta', 360, 740], ['hi', 390, 844]]) {
  const { ctx, page } = await session(w, h);
  await page.locator('[data-lang-select]').selectOption(locale);
  await page.waitForTimeout(300);
  await shot(page, `03-${locale}-recovery-${w}.png`, w < 500);
  await ctx.close();
}
for (const [w, h] of [[360, 740], [390, 844]]) {
  const { ctx, page } = await session(w, h);
  await page.locator('[data-room-control="terminal"]').click();
  await page.getByRole('button', { name: 'HELP' }).click();
  await shot(page, `04-mobile-terminal-${w}.png`, true);
  await page.getByRole('button', { name: 'CLOSE TERMINAL' }).click();
  await to(page, 'rescue', 1);
  await shot(page, `04-mobile-rescue-controls-${w}.png`, true);
  await ctx.close();
}
{ // full desktop story still intact: Evergreen and an ending at the laptop size
  const { ctx, page } = await session(1917, 918);
  await to(page, 'fabricated');
  await shot(page, '07-story-fabricated-1917.png');
  await to(page, 'backup');
  await page.locator('input[value="PERSONALITY.SYS"]').check();
  await page.locator('.bk-write').click();
  await page.clock.runFor(3000);
  await page.clock.runFor(700);
  await talk(page).click();
  await settle(page);
  await shot(page, '07-story-reason-1917.png');
  await page.clock.runFor(700);
  await talk(page).click();
  await page.clock.runFor(1500);
  await settle(page);
  await shot(page, '07-story-ending-c-1917.png');
  await ctx.close();
}
await browser.close();
console.log('captured');
