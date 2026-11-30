import { expect, test } from '@playwright/test';
import { SAMPLES } from '../site/assets/js/audio.js';

const talk = (page) => page.locator('[data-talk-trigger]');
const skip = (page) => page.locator('[data-story-skip]');
const soundCard = (page) => page.locator('[data-sound-card]');
const audioState = (page) => page.evaluate(() => window.BUDDY_AUDIO.getState());
const storyState = (page) => page.evaluate(() => window.BUDDY_STORY.getState());

async function open(page, path = '/pricng?fresh', { motion = 'reduce', size = [1366, 768], clock = false } = {}) {
  if (clock) await page.clock.install();
  await page.emulateMedia({ reducedMotion: motion });
  await page.setViewportSize({ width: size[0], height: size[1] });
  const res = await page.goto(path);
  expect(res.status()).toBe(404);
  await page.waitForFunction(() => window.BUDDY_AUDIO && window.BUDDY_STORY);
  if (clock) await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
}

async function advanceTo(page, targetScreen) {
  for (let i = 0; i < 30; i++) {
    const s = await storyState(page);
    if (s.screen === targetScreen) return;
    if (s.interruptReady) await page.clock.runFor(s.traceRemaining);
    else { await page.clock.runFor(700); await talk(page).click(); }
  }
  throw new Error(`Did not reach ${targetScreen}`);
}

test.describe('Stage 5.3 cinematic hardware audio', () => {
  test('all 18 self-hosted audio samples return 200 OK with audio/mpeg MIME and total under 500 KB', async ({ request }) => {
    let totalBytes = 0;
    const paths = Object.values(SAMPLES);
    expect(paths.length).toBe(18);
    for (const p of paths) {
      const res = await request.get(p, { maxRedirects: 0 });
      expect(res.status(), p).toBe(200);
      expect(res.headers()['content-type']).toContain('audio/mpeg');
      totalBytes += (await res.body()).length;
    }
    expect(totalBytes).toBeLessThan(500 * 1024);
  });

  test('audio is off by default with zero AudioContext and zero /assets/audio/ fetches even after Stay with Buddy', async ({ page }) => {
    const audioRequests = [];
    page.on('request', (req) => { if (req.url().includes('/assets/audio/')) audioRequests.push(req.url()); });
    await open(page, '/pricng?fresh', { motion: 'no-preference' });
    await talk(page).click(); // Stay with Buddy must NEVER enable audio
    await page.waitForTimeout(300);
    expect(audioRequests).toEqual([]);
    expect(await audioState(page)).toMatchObject({ enabled: false, contexts: 0, fetchCount: 0, typingCount: 0 });
  });

  test('explicit opt-in lazy-loads samples once, upgrades ambience to computer-hum.mp3, and reuses buffers', async ({ page }) => {
    const audioRequests = [];
    page.on('request', (req) => { if (req.url().includes('/assets/audio/')) audioRequests.push(new URL(req.url()).pathname); });
    await open(page, '/pricng?fresh', { motion: 'reduce' });
    expect(audioRequests).toEqual([]);

    await soundCard(page).click();
    await expect.poll(async () => (await audioState(page)).ambientMode, { timeout: 5000 }).toBe('sample');
    await expect.poll(async () => (await audioState(page)).loadedSamples.includes('key-01'), { timeout: 5000 }).toBe(true);

    const afterFirstLoad = await audioState(page);
    const requestCountAfterOptIn = audioRequests.length;
    expect(requestCountAfterOptIn).toBeGreaterThanOrEqual(8);

    // Toggle off and back on: buffers are reused with zero duplicate fetches
    await soundCard(page).click();
    expect(await audioState(page)).toMatchObject({ enabled: false, ambient: false, activeSources: 0, contextState: 'suspended' });
    await soundCard(page).click();
    expect(await audioState(page)).toMatchObject({ enabled: true, ambient: true, ambientMode: 'sample', contexts: 1 });
    expect(audioRequests.length).toBe(requestCountAfterOptIn);
    expect((await audioState(page)).fetchCount).toBe(afterFirstLoad.fetchCount);
  });

  test('natural typing is rate-limited, stops on manual finish/mute/language switch, and stays silent under reduced motion', async ({ page }) => {
    // 1. Reduced motion: instant text produces zero typing keystrokes
    await open(page, '/pricng?fresh', { motion: 'reduce' });
    await soundCard(page).click();
    await expect.poll(async () => (await audioState(page)).loadedSamples.includes('key-01')).toBe(true);
    await talk(page).click();
    expect((await audioState(page)).typingCount).toBe(0);

    // 2. Normal motion: natural rate-limited mechanical typing (far fewer than character count)
    await open(page, '/pricng?fresh', { motion: 'no-preference' });
    await soundCard(page).click();
    await expect.poll(async () => (await audioState(page)).loadedSamples.includes('key-01')).toBe(true);
    await talk(page).click(); // Beat 02 ("You stayed? Most people leave before I finish blinking.", 54 chars)
    await expect(talk(page)).toHaveText('Who are you?', { timeout: 5000 });
    const typedCount = (await audioState(page)).typingCount;
    expect(typedCount).toBeGreaterThan(0);
    expect(typedCount).toBeLessThan(20); // rate-limited ~6-9/sec, never 1 per char

    // 3. Language switch mid-typing stops typing cleanly without runaway sounds
    await talk(page).click(); // Beat 03 starts typing
    await page.waitForTimeout(160);
    await page.locator('[data-lang-select]').selectOption('ta');
    const countAfterSwitch = (await audioState(page)).typingCount;
    await page.waitForTimeout(300);
    expect((await audioState(page)).typingCount).toBe(countAfterSwitch);

    // 4. Rapid advancement + immediate mute stops all active playback immediately
    await talk(page).click(); // Beat 04 starts typing in Tamil
    await page.waitForTimeout(120);
    await soundCard(page).click(); // immediate mute
    expect(await audioState(page)).toMatchObject({ enabled: false, ambient: false, activeSources: 0, contextState: 'suspended' });
  });

  test('missing audio samples fall back gracefully to Web Audio synthesis with zero errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/assets/audio/*.mp3', (route) => route.fulfill({ status: 404, body: '' }));
    await open(page, '/pricng?fresh', { motion: 'reduce' });
    await soundCard(page).click();
    await page.waitForTimeout(250);
    expect(await audioState(page)).toMatchObject({ enabled: true, ambient: true, ambientMode: 'synth' });
    expect(await page.evaluate(() => window.BUDDY_AUDIO.cue('lamp-off'))).toBe(true);
    expect(await page.evaluate(() => window.BUDDY_AUDIO.cue('floppy-select'))).toBe(true);
    expect(errors).toEqual([]);
  });

  test('terminal typing plays keystrokes, ignores held-key repeats and paste bursts, and ignores unrelated keys', async ({ page }) => {
    await open(page, '/pricng?fresh', { motion: 'reduce' });
    await soundCard(page).click();
    await expect.poll(async () => (await audioState(page)).loadedSamples.includes('enter')).toBe(true);

    // Spy on cue calls
    await page.evaluate(() => {
      window.__cues = [];
      const orig = window.BUDDY_AUDIO.cue;
      window.BUDDY_AUDIO.cue = (name) => { window.__cues.push(name); return orig(name); };
    });

    // Unrelated key on body must not trigger terminal sounds
    await page.keyboard.press('a');
    expect(await page.evaluate(() => window.__cues)).toEqual([]);

    // Open terminal via keyboard hotspot -> 'keyboard' cue
    await page.getByRole('button', { name: "Open Buddy's terminal" }).click();
    const input = page.getByLabel('Terminal command');
    await expect(input).toBeFocused();
    await input.press('h');
    await input.press('Backspace');
    // Simulated held-key repeat and paste must not spam key cues
    await input.evaluate((el) => {
      for (let i = 0; i < 10; i++) el.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', repeat: true, bubbles: true }));
      el.value = 'HELP';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await input.press('Enter');
    const cues = await page.evaluate(() => window.__cues);
    expect(cues.filter((c) => c === 'key').length).toBe(1);
    expect(cues).toContain('backspace');
    expect(cues).toContain('enter');
  });

  test('gameplay cues: telephone disconnect, memory repair (damaged only), floppy copy/done, REASON.TXT & Endings A/D silence, Replay mute', async ({ page }) => {
    await open(page, '/pricng?fresh', { motion: 'reduce', clock: true });
    await soundCard(page).click();
    await page.evaluate(() => {
      window.__cues = [];
      const orig = window.BUDDY_AUDIO.cue;
      window.BUDDY_AUDIO.cue = (name) => { window.__cues.push(name); return orig(name); };
    });

    // Screen 12 Telephone pickup + disconnect
    await advanceTo(page, '11');
    await page.clock.runFor(700);
    await talk(page).click(); // -> 12
    await talk(page).click(); // Disconnect Evergreen
    expect(await page.evaluate(() => window.__cues)).toContain('telephone-pickup');
    expect(await page.evaluate(() => window.__cues)).toContain('telephone-disconnect');

    // Screen 13 Memory repair: healthy block & repeat repaired click produce zero repair cues
    await talk(page).click(); // -> 13
    await page.evaluate(() => { window.__cues = []; });
    const blocks = page.locator('[data-memory-block]');
    await blocks.nth(0).click(); // healthy
    expect(await page.evaluate(() => window.__cues)).toEqual([]);
    await blocks.nth(2).click(); // damaged #1
    await blocks.nth(2).click(); // already repaired
    expect(await page.evaluate(() => window.__cues)).toEqual(['memory-repair']);
    for (const idx of [9, 13, 22, 28, 33]) {
      await page.clock.runFor(100);
      await blocks.nth(idx).click();
    }
    expect(await page.evaluate(() => window.__cues.at(-1))).toBe('memory-complete');

    // Screen 14 -> 15 Floppy select, write, done -> Screen 16 REASON.TXT silence -> Ending D silence -> Replay mute
    await talk(page).click(); // -> 14
    await page.clock.runFor(700);
    await page.evaluate(() => { window.__cues = []; });
    await talk(page).click(); // -> 15 backup
    expect(await page.evaluate(() => window.__cues)).toContain('floppy-select');
    await page.locator('.bk-row input[value="JOKES.TXT"]').check();
    await page.locator('.bk-write').click();
    expect(await page.evaluate(() => window.__cues)).toContain('floppy-done');

    await talk(page).click(); // -> 16 REASON.TXT
    expect(await audioState(page)).toMatchObject({ enabled: true, ambient: false, activeSources: 0 });
    expect(await page.evaluate(() => window.BUDDY_AUDIO.cue('key'))).toBe(false);

    await talk(page).click(); // -> 17D Ending D
    expect(await audioState(page)).toMatchObject({ enabled: true, ambient: false, activeSources: 0 });

    await talk(page).click(); // Replay -> sound resets to OFF
    await expect(soundCard(page)).toHaveAttribute('aria-pressed', 'false');
    expect(await audioState(page)).toMatchObject({ enabled: false, ambient: false, activeSources: 0 });

    // Ending A returning silence
    await page.evaluate(() => {
      localStorage.setItem('buddy404.outcome', JSON.stringify({ schemaVersion: 1, completedEnding: 'A', selectedMemoryIds: [], hasCompletedRescue: false }));
    });
    await page.goto('/pricng');
    await page.waitForFunction(() => window.BUDDY_AUDIO);
    await soundCard(page).click();
    expect(await audioState(page)).toMatchObject({ enabled: true, ambient: false, activeSources: 0 });
  });
});
