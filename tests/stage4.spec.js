import { expect, test } from '@playwright/test';
import { runCommand, COMMANDS } from '../site/assets/js/side-quests.js';
import { getLocale, t, SUPPORTED_LOCALES } from '../site/assets/js/i18n.js';

// Stage 4: sound card, terminal, three-language recovery, recovered REASON.TXT, line inspection.
const KEY = 'buddy404.outcome';
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const scene = async (page) => (await state(page)).scene;
const talk = (page) => page.locator('[data-talk-trigger]');
const audioState = (page) => page.evaluate(() => window.BUDDY_AUDIO.getState());
const soundCard = (page) => page.getByRole('button', { name: 'Buddy Sound Card' });
const terminalLog = (page) => page.locator('.terminal__log');

async function open(page, path = '/pricng', { motion = 'reduce', size = [1366, 768] } = {}) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: motion });
  await page.setViewportSize({ width: size[0], height: size[1] });
  const response = await page.goto(path);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  return response;
}
async function toScene(page, target, beat = 0) {
  for (let i = 0; i < 50; i++) {
    const s = await state(page);
    if (s.scene === target && s.beat === beat) return;
    if (s.interruptReady) await page.clock.runFor(s.traceRemaining);
    else if (['rescue-ready', 'connection', 'memory'].includes(s.scene)) await page.locator('[data-story-skip]').click();
    else { await page.clock.runFor(700); await talk(page).click(); }
  }
  throw new Error(`did not reach ${target}`);
}
async function command(page, text) {
  const input = page.getByLabel('Terminal command');
  await input.fill(text);
  await input.press('Enter');
}

test.describe('pure side-quest rules', () => {
  test('exactly five commands, case-insensitive, unknown input is harmless', () => {
    expect(COMMANDS).toEqual(['HELP', 'DIR', 'STATUS', 'ABOUT', 'RESET BUDDY']);
    expect(runCommand('  help ', {}).lines.join(' ')).toContain('RESET BUDDY');
    expect(runCommand('reset   buddy', {}).confirmReset).toBe(true);
    for (const bad of ['TYPE REASON.TXT', 'del *.*', 'eval(1)', '<script>', 'format c:']) {
      expect(runCommand(bad, {}).lines).toEqual(['BAD COMMAND OR FILE NAME. TYPE HELP.']);
    }
    const dir = (info) => runCommand('DIR', info).lines.join('\n');
    expect(dir({})).not.toContain('REASON.TXT');
    expect(dir({ backup: ['JOKES.TXT'], revealed: true })).toContain('REASON.TXT');
    expect(dir({})).toContain('/pricing/');
    expect(runCommand('status', { ending: 'A' }).lines).toEqual(['LAST OPERATION: SUCCESSFUL', 'VISITOR ROUTED HOME SAFELY.', 'BUDDY: OFFLINE.']);
  });
  test('locales: en, ta, hi with English fallback', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'ta', 'hi']);
    expect(getLocale('ta-IN')).toBe('ta');
    expect(getLocale('fr-FR')).toBe('en');
    expect(t('open', 'hi', { label: 'मूल्य' })).toBe('मूल्य पेज खोलें');
    expect(t('status', 'ta')).toBe('404 · பக்கம் கிடைக்கவில்லை');
    for (const locale of ['en', 'ta', 'hi']) expect(t('storyNote', locale)).toBe('');
  });
});

test('sound is off by default: no AudioContext until the visitor turns the Buddy Sound Card on', async ({ page }) => {
  await page.addInitScript(() => {
    window.__contexts = 0;
    const Real = window.AudioContext;
    window.AudioContext = class extends Real { constructor(...a) { super(...a); window.__contexts++; } };
  });
  await open(page);
  await toScene(page, 'disturbance');
  await page.getByRole('button', { name: 'Toggle desk lamp' }).click();
  expect(await page.evaluate(() => window.__contexts)).toBe(0);
  await expect(soundCard(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(soundCard(page)).toContainText('Buddy Sound Card');
  expect(await soundCard(page).evaluate((b) => getComputedStyle(b, '::after').content)).toBe('" · OFF"');
  await soundCard(page).click();
  await expect(soundCard(page)).toHaveAttribute('aria-pressed', 'true');
  expect(await audioState(page)).toMatchObject({ enabled: true, contexts: 1, contextState: 'running', ambient: true });
  expect(await page.evaluate(() => window.__contexts)).toBe(1);
  for (let i = 0; i < 9; i++) await soundCard(page).click(); // repeated toggles
  expect(await audioState(page)).toMatchObject({ enabled: false, contexts: 1, ambient: false, activeSources: 0 });
  await page.reload(); // a new visit (or ?fresh) never re-enables sound
  await page.waitForFunction(() => window.BUDDY_AUDIO);
  expect(await audioState(page)).toMatchObject({ enabled: false, contexts: 0 });
});

test('muting stops cues and the hum at once; REASON-time silence and cues are requests only', async ({ page }) => {
  await open(page);
  await soundCard(page).click();
  await page.evaluate(() => { window.BUDDY_AUDIO.cue('restore'); window.BUDDY_AUDIO.cue('floppy-copy'); });
  expect((await audioState(page)).activeSources).toBeGreaterThan(0);
  expect(await page.evaluate(() => [window.BUDDY_AUDIO.cue('lamp'), window.BUDDY_AUDIO.cue('lamp')])).toEqual([true, false]); // no stacked duplicates
  await soundCard(page).click();
  expect(await audioState(page)).toMatchObject({ enabled: false, contextState: 'suspended', ambient: false, activeSources: 0 });
  expect(await page.evaluate(() => window.BUDDY_AUDIO.cue('restore'))).toBe(false);
});

test('replay starts silent after an opted-in visitor reaches the silent ending', async ({ page }) => {
  await open(page);
  await soundCard(page).click();
  await toScene(page, 'backup');
  await page.locator('input[value="JOKES.TXT"]').check();
  await page.locator('.bk-write').click();
  await talk(page).click();
  expect(await scene(page)).toBe('revelation');
  expect(await audioState(page)).toMatchObject({ enabled: true, ambient: false, activeSources: 0 });
  await talk(page).click();
  expect(await scene(page)).toBe('ending-d');
  expect(await audioState(page)).toMatchObject({ enabled: true, ambient: false, activeSources: 0 });
  await talk(page).click();
  expect(await scene(page)).toBe('opening');
  await expect(soundCard(page)).toHaveAttribute('aria-pressed', 'false', { timeout: 1500 });
  expect(await audioState(page)).toMatchObject({ enabled: false, ambient: false, activeSources: 0, contexts: 1 });
  await soundCard(page).click();
  expect(await audioState(page)).toMatchObject({ enabled: true, ambient: true, contexts: 1 });
});

test('no Web Audio support: the card says so and the story still plays', async ({ page }) => {
  await page.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; });
  await open(page);
  await expect(soundCard(page)).toBeDisabled();
  expect(await soundCard(page).evaluate((b) => getComputedStyle(b, '::after').content)).toBe('" · UNAVAILABLE"');
  await toScene(page, 'evergreen');
  expect(await audioState(page)).toMatchObject({ available: false, enabled: false });
});

test('terminal: keyboard hotspot, five commands, inert input, Escape/Close restore focus and story', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { window.__dialogs = 0; window.addEventListener('error', () => window.__dialogs++); });
  page.on('dialog', () => { throw new Error('no dialog may open'); });
  await toScene(page, 'conversation', 1);
  const before = await state(page);
  const hotspot = page.getByRole('button', { name: "Open Buddy's terminal" });
  await hotspot.click();
  await expect(page.getByLabel('Terminal command')).toBeFocused();
  await expect(page.locator('#room-stage')).toHaveAttribute('data-crt-mode', 'utility');
  await expect(page.locator('[data-crt-interface] .terminal')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
  await command(page, 'help');
  for (const c of ['DIR', 'STATUS', 'ABOUT', 'RESET BUDDY']) await expect(terminalLog(page)).toContainText(c);
  await command(page, 'Dir');
  await expect(terminalLog(page)).toContainText('VISITOR_0404.DAT     640 KB');
  await expect(terminalLog(page)).toContainText('/about/');
  await expect(terminalLog(page)).not.toContainText('REASON.TXT');
  await command(page, 'STATUS');
  await expect(terminalLog(page)).toContainText('BUDDY v0.1 .......... ONLINE');
  await command(page, 'about');
  await expect(terminalLog(page)).toContainText('FIRST BOOT 30-NOV-1995 16:04');
  await command(page, '<img src=x onerror="window.__pwned=1">');
  await command(page, 'TYPE REASON.TXT');
  await expect(terminalLog(page)).toContainText('BAD COMMAND OR FILE NAME. TYPE HELP.');
  expect(await page.evaluate(() => [document.querySelectorAll('.terminal img').length, window.__pwned])).toEqual([0, undefined]);
  // Move backward from the prompt and read the existing scrollback with the keyboard.
  const history = page.getByRole('log', { name: 'Terminal output' });
  await page.keyboard.press('Shift+Tab');
  await expect(history).toBeFocused({ timeout: 1500 });
  expect(await history.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('Home');
  await expect.poll(() => history.evaluate((el) => el.scrollTop)).toBe(0);
  expect(await page.locator('body').innerText()).not.toMatch(/CONTINUE\? \[Y\/N\]|PRESSED BY BUDDY/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.terminal')).toHaveCount(0);
  await expect(hotspot).toBeFocused();
  expect(await state(page)).toMatchObject({ scene: before.scene, beat: before.beat, step: before.step });
  await hotspot.click();
  await page.getByRole('button', { name: 'CLOSE TERMINAL' }).click();
  await expect(hotspot).toBeFocused();
  await expect(talk(page)).toBeVisible();
});

test('an open terminal pauses the trace; nothing advances behind it', async ({ page }) => {
  await open(page);
  await toScene(page, 'conversation', 2);
  await talk(page).click();
  expect((await state(page)).interruptReady).toBe(true);
  await page.getByRole('button', { name: "Open Buddy's terminal" }).click();
  await page.clock.runFor(120_000);
  expect(await scene(page)).toBe('conversation');
  await page.keyboard.press('Escape');
  await page.clock.runFor((await state(page)).traceRemaining - 1);
  expect(await scene(page)).toBe('conversation');
  await page.clock.runFor(1);
  expect(await scene(page)).toBe('disturbance');
  await expect(page.getByRole('button', { name: "Open Buddy's terminal" })).toHaveCount(0); // not during the attack
});

test('RESET BUDDY asks first, then clears only Buddy\'s record', async ({ page }) => {
  await open(page);
  const record = { schemaVersion: 1, completedEnding: 'B', selectedMemoryIds: ['PERSONALITY.SYS', 'VISITOR_0404.DAT'], hasCompletedRescue: true };
  await page.evaluate(([k, v]) => { localStorage.setItem(k, v); localStorage.setItem('unrelated', 'keep'); }, [KEY, JSON.stringify(record)]);
  await page.goto('/pricng');
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await scene(page)).toBe('returning');
  await page.getByRole('button', { name: "Open Buddy's terminal" }).click();
  await command(page, 'dir');
  await expect(terminalLog(page)).toContainText('REASON.TXT        READ-ONLY  (RECOVERED)');
  await command(page, 'status');
  await expect(terminalLog(page)).toContainText('VISITOR_0404.DAT ... OK');
  await command(page, 'reset buddy');
  await command(page, 'no');
  await expect(terminalLog(page)).toContainText('RESET CANCELLED.');
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).not.toBeNull();
  await page.getByRole('button', { name: 'RESET BUDDY' }).click(); // the touch shortcut
  await command(page, 'YES');
  await expect(terminalLog(page)).toContainText('RESET COMPLETE.');
  expect(await page.evaluate((k) => [localStorage.getItem(k), localStorage.getItem('unrelated')], KEY)).toEqual([null, 'keep']);
  await page.keyboard.press('Escape');
  expect(await scene(page)).toBe('opening');
  await expect(talk(page)).toHaveText('Stay with Buddy');
  expect((await audioState(page)).enabled).toBe(false);
});

test('mobile terminal: room control, touch command keys, same panel across resizes', async ({ page }) => {
  await open(page, '/pricng', { size: [360, 740] });
  const control = page.locator('[data-room-control="terminal"]');
  await expect(control).toBeVisible();
  await control.click();
  const panel = page.locator('[data-safety-mount] .terminal');
  await expect(panel).toBeVisible();
  for (const key of await panel.locator('button').all()) expect((await key.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await panel.getByRole('button', { name: 'HELP' }).click();
  await expect(terminalLog(page)).toContainText('STATUS ....... HOW BUDDY IS DOING');
  for (const [w, h, inGlass] of [[1366, 768, true], [390, 844, false], [320, 568, false]]) {
    await page.setViewportSize({ width: w, height: h });
    await expect(page.locator('.terminal')).toHaveCount(1);
    await expect.poll(() => page.locator('.terminal').evaluate((el) => Boolean(el.closest('.crt-screen-viewport')))).toBe(inGlass);
    await expect(terminalLog(page)).toContainText('HOW BUDDY IS DOING');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'CLOSE TERMINAL' }).click();
  await expect(control).toBeFocused();
});

for (const [locale, home, prompt, suggestLabel, s02Snippet] of [
  ['ta', 'முகப்புக்குத் திரும்பவும்', 'நீங்கள் தேடும் பக்கம் இங்கே இல்லை.', '/pricing/ பக்கமா?', 'நீங்கள் நின்றீர்களா?'],
  ['hi', 'मुखपृष्ठ पर जाएँ', 'आप जो पेज खोज रहे हैं, वह यहाँ नहीं है।', 'क्या आप /pricing/ खोज रहे थे?', 'आप रुक गए?'],
]) {
  test(`${locale} recovery: translated essentials, accurate lang attributes, real navigation, no overflow`, async ({ page }) => {
    for (const [w, h] of [[1917, 918], [360, 740], [320, 568]]) {
      await open(page, '/pricng', { size: [w, h] });
      const settingsBtn = page.locator('[data-settings-toggle]');
      if (await settingsBtn.isVisible()) await settingsBtn.click();
      await page.getByLabel('Language').selectOption(locale);
      if (await settingsBtn.isVisible()) await page.locator('[data-settings-close]').click();
      const homeLink = page.getByRole('link', { name: home });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('lang', locale);
      await expect(page.locator('[data-crt-error]')).toHaveText(prompt);
      await expect(page.locator('.recovery__lang-note')).toBeHidden();
      await expect(page.getByRole('link', { name: suggestLabel })).toHaveAttribute('href', '/pricing/');
      await expect(talk(page)).toHaveAttribute('lang', locale);
      expect(await page.evaluate(() => document.documentElement.lang)).toBe(locale);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const control of await page.locator('#recovery a, #recovery button, #recovery summary').all()) {
        if (!(await control.isVisible())) continue;
        expect(await control.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      }
      await expect(homeLink).toBeInViewport();
    }
    await page.getByRole('link', { name: suggestLabel }).click({ trial: true }); // the translated real suggestion is clickable
    await talk(page).click(); // the story continues in the selected language
    await expect(page.locator('[data-buddy-dialogue]')).toContainText(s02Snippet);
    const [response] = await Promise.all([page.waitForNavigation(), page.getByRole('link', { name: home }).click()]);
    expect(response.status()).toBe(200);
  });
}

test('a Tamil browser starts in Tamil; switching back to English restores the original text', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'ta-IN' });
  const page = await ctx.newPage();
  await page.goto('/nope');
  await page.waitForFunction(() => window.BUDDY_STORY);
  await expect(page.getByRole('link', { name: 'முகப்புக்குத் திரும்பவும்' })).toBeVisible();
  await expect(page.locator('[data-fallback-note]')).toHaveAttribute('lang', 'ta');
  await page.getByLabel('மொழி').selectOption('en');
  await expect(page.getByRole('link', { name: 'Return home' })).not.toHaveAttribute('lang', /.*/);
  await expect(talk(page)).toHaveText('Stay with Buddy');
  await expect(page.locator('.crt-screen-viewport').getByRole('link', { name: 'Return home' })).toBeVisible();
  const [response] = await Promise.all([page.waitForNavigation(), page.getByRole('link', { name: 'Return home' }).click()]);
  expect(response.status()).toBe(200);
  await ctx.close();
});

test('a refresh after WRITE BACKUP keeps the selection and offers the unread REASON.TXT with its original times', async ({ page }) => {
  await open(page);
  await toScene(page, 'backup');
  for (const id of ['PERSONALITY.SYS', 'JOKES.TXT']) await page.locator(`input[value="${id}"]`).check();
  await page.locator('.bk-write').click();
  const { timeline, traceCompletedAt } = await state(page);
  await page.reload(); // before REASON.TXT was opened
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await state(page)).toMatchObject({ scene: 'returning', ending: 'C' });
  await expect(talk(page)).toHaveText('Read REASON.TXT');
  await talk(page).click();
  expect(await scene(page)).toBe('archive');
  const fmt = (ms) => page.evaluate((x) => new Date(x).toTimeString().slice(0, 8), ms);
  const text = await page.locator('[data-story-card]').innerText();
  expect(text).toContain(`Y PRESSED BY BUDDY: ${await fmt(timeline.intervention)}`);
  expect(text).toContain(`VISITOR ARRIVED: ${await fmt(timeline.arrival)}`);
  expect(text).toContain(`TRACE COMPLETE: ${await fmt(traceCompletedAt)}`);
  expect(text).toContain('DESTINATION: NOT FOUND');
  await talk(page).click(); // Close REASON.TXT
  expect(await scene(page)).toBe('returning');
  await expect(talk(page)).toHaveText('Replay story');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)).toMatchObject({ completedEnding: 'C', selectedMemoryIds: ['PERSONALITY.SYS', 'JOKES.TXT'], revealed: true });
  await page.reload();
  await page.waitForFunction(() => window.BUDDY_STORY);
  await expect(talk(page)).toHaveText('Replay story'); // read once: replay is offered next time
});

test('reading REASON.TXT in the session marks it read for the next visit', async ({ page }) => {
  await open(page);
  await toScene(page, 'backup');
  await page.locator('input[value="FIRST_OWNER.BMP"]').check();
  await page.locator('.bk-write').click();
  await page.clock.runFor(700);
  await talk(page).click();
  expect(await scene(page)).toBe('revelation');
  await page.reload();
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await state(page)).toMatchObject({ scene: 'returning', ending: 'D' });
  await expect(talk(page)).toHaveText('Replay story');
});

test('telephone utility can be inspected and skipped without changing backup eligibility or networking', async ({ page }) => {
  await open(page);
  const phone = page.getByRole('button', { name: 'Inspect telephone connection' });
  await toScene(page, 'decision');
  await expect(phone).toHaveCount(0);
  await toScene(page, 'rescue-ready');
  const requests = [];
  page.on('request', (request) => requests.push(request));
  await phone.click();
  await expect(talk(page)).toBeFocused();
  await expect(page.locator('.line')).toContainText('EVERGREEN LINE: CONNECTED');
  await expect(page.locator('.line')).toContainText('Fictional connection simulation');
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await expect(phone).toHaveCount(0);
  expect(await state(page)).toMatchObject({ screen: '13', lineDisconnected: false, committed: false, attackActive: true });
  await expect(page).toHaveURL(/[/]pricng$/);
  await toScene(page, 'backup');
  await page.locator('input[value="PERSONALITY.SYS"]').check();
  await page.locator('input[value="VISITOR_0404.DAT"]').check();
  await page.locator('.bk-write').click();
  await talk(page).click();
  await talk(page).click();
  expect(await scene(page)).toBe('ending-b');
  expect(requests.filter((request) => ['fetch', 'xhr', 'document'].includes(request.resourceType()))).toEqual([]);
});

test('standby closes an optional panel and keeps the story where it was', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: "Open Buddy's terminal" }).click();
  const power = page.getByRole('button', { name: 'Monitor power' });
  await power.click();
  await expect(page.locator('.terminal')).toHaveCount(0);
  await expect(page.locator('[data-safety-mount]').getByRole('link', { name: 'Return home' })).toBeVisible();
  await power.click();
  expect(await scene(page)).toBe('opening');
  await expect(talk(page)).toHaveText('Stay with Buddy');
});

test('static recovery survives unavailable Stage 4 modules', async ({ page }) => {
  for (const module of ['audio.js', 'side-quests.js', 'i18n.js']) {
    await page.unrouteAll();
    await page.route(`**/assets/js/${module}`, (route) => route.abort());
    expect((await page.goto('/a/b/c')).status()).toBe(404);
    await expect(page.locator('[data-safety-mount]').getByRole('link', { name: 'Return home' })).toBeVisible({ timeout: 2000 });
    await expect(page.locator('[data-sound-card]')).toBeHidden();
    await expect(page.locator('[data-lang-control]')).toBeHidden();
  }
});
