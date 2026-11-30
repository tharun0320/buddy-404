import { expect, test } from '@playwright/test';

// Stage 2 story: deterministic with Playwright's fake clock and reduced motion (no typewriter).
const scene = (page) => page.evaluate(() => window.BUDDY_STORY.getState().scene);
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const talk = (page) => page.locator('[data-talk-trigger]');
const forbidden = /REASON\.TXT|CONTINUE\?|\[Y\/N\]|pressed Y|before you (arrived|got here)/i;

async function open(page, path = '/pricng', { motion = 'reduce', size = [1366, 768] } = {}) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: motion });
  await page.setViewportSize({ width: size[0], height: size[1] });
  const response = await page.goto(path);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100)); // time moves only via runFor
  return response;
}

/** Click the story choice until `target`; the trace gate is passed with the fake clock. */
async function toScene(page, target) {
  for (let i = 0; i < 40 && (await scene(page)) !== target; i++) {
    if ((await state(page)).interruptReady) await page.clock.runFor(21_000);
    else {
      await page.clock.runFor(700); // past the decision guard; harmless elsewhere
      await talk(page).click();
    }
  }
  expect(await scene(page)).toBe(target);
}

async function bodyText(page) { return page.evaluate(() => document.body.innerText); }

test('opening recovery is immediate and the story waits for explicit consent', async ({ page }) => {
  expect((await open(page)).status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: 'Open Pricing' })).toHaveAttribute('href', '/pricing/');
  await expect(talk(page)).toHaveText('Stay with Buddy');
  await page.clock.runFor(10 * 60_000); // ten idle minutes
  expect(await state(page)).toMatchObject({ scene: 'opening', step: 0, attackActive: false });
  await expect(page.locator('[data-story-card]')).toBeHidden();
  await expect(page.locator('#room-stage')).toHaveAttribute('data-lighting', 'warm');
  expect(await bodyText(page)).not.toMatch(/Good news|Evergreen makes sure/);
});

test('early leavers and short conversations never start the takeover or leave a trace', async ({ page }) => {
  await open(page);
  await talk(page).click(); // one beat of consent, then the visitor lingers
  await page.clock.runFor(5 * 60_000);
  expect(await state(page)).toMatchObject({ scene: 'conversation', beat: 0, interruptReady: false });
  const [home] = await Promise.all([page.waitForNavigation(), page.getByRole('link', { name: 'Return home' }).click()]);
  expect(home.status()).toBe(200);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect((await page.goto('/pricng')).status()).toBe(404);
  await page.waitForFunction(() => window.BUDDY_STORY);
  expect(await scene(page)).toBe('opening');
  await expect(page.locator('[data-buddy-face]')).toBeVisible();
  await expect(talk(page)).toHaveText('Stay with Buddy');
});

test('trace boundary: the disturbance waits for arrival + 20 s, then interrupts exactly once', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 5; i++) await talk(page).click();
  const { timeline, interruptReady } = await state(page);
  expect(interruptReady).toBe(true);
  expect(timeline.intervention).toBe(timeline.arrival - 1000);
  expect(timeline.traceComplete).toBe(timeline.arrival + 20_000);
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText(/leads somewh—$/);
  await expect(talk(page)).toHaveAttribute('aria-disabled', '');
  await talk(page).click(); // waiting: no skip
  const remaining = await page.evaluate((t) => t - Date.now(), timeline.traceComplete);
  expect(remaining).toBeGreaterThan(1200);
  await page.clock.runFor(remaining - 1);
  expect(await scene(page)).toBe('conversation');
  await page.clock.runFor(1);
  expect(await scene(page)).toBe('disturbance');
  await expect(page.locator('#room-stage')).toHaveAttribute('data-lighting', 'dim');
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
  await expect(page.locator('[data-story-card]')).toContainText('A better result is ready for this address.');
  await expect(page.locator('[data-story-card]')).toContainText('nothing here touches your device');
  await expect(talk(page)).not.toHaveAttribute('aria-disabled', /.*/);
  await page.clock.runFor(60_000);
  expect(await state(page)).toMatchObject({ scene: 'disturbance', beat: 0 });
});

test('after the trace is complete, the interruption follows the cut-off line by 1.2 s', async ({ page }) => {
  await open(page);
  await talk(page).click();
  await page.clock.runFor(25_000);
  for (let i = 0; i < 4; i++) await talk(page).click();
  await page.clock.runFor(1199);
  expect(await scene(page)).toBe('conversation');
  await page.clock.runFor(1);
  expect(await scene(page)).toBe('disturbance');
});

test('full story: takeover, fabricated page, warning, removal, confession and the rescue-ready boundary', async ({ page }) => {
  const requests = [];
  page.on('request', (r) => requests.push(r));
  await open(page);
  const loaded = requests.length;
  await page.evaluate(() => {
    window.__scenes = [];
    window.addEventListener('buddy:story-scene', (e) => window.__scenes.push(e.detail.scene));
  });
  const stage = page.locator('#room-stage');
  const card = page.locator('[data-story-card]');
  const glass = page.locator('.crt-screen-viewport');

  await toScene(page, 'evergreen');
  await expect(stage).toHaveAttribute('data-crt-mode', 'takeover');
  await expect(stage).toHaveAttribute('data-lighting', 'sterile');
  await expect(glass.locator('[data-story-card]')).toContainText('Good news! We found the page you were looking for.');
  await expect(card).toContainText('We noticed an outdated recovery system.');
  await expect(card).toContainText('No action needed.');
  await expect(page.locator('[data-buddy-live]')).toContainText('Good news!');
  await expect(page.getByRole('heading', { name: "404: DON'T SAVE ME" })).toHaveCount(1);

  await talk(page).click(); // within 500 ms of the light takeover: ignored (photosensitivity guard)
  expect(await scene(page)).toBe('evergreen');
  await page.clock.runFor(500);
  await talk(page).click();
  expect(await scene(page)).toBe('fabricated');
  await expect(card).toContainText('FREE PLAN');
  await expect(card).toContainText('$49/month');
  await expect(card).toContainText('✓ Page found');
  await expect(card).toContainText('not a real page');
  await expect(card.locator('a')).toHaveCount(0); // nothing fake is a link
  const real = glass.locator('[data-suggestions] a');
  await expect(real).toHaveAttribute('href', '/pricing/');
  await expect(real).toBeVisible();
  await page.clock.runFor(10 * 60_000); // a long inspection never advances the scene
  expect(await scene(page)).toBe('fabricated');
  const fake = card.getByRole('button', { name: 'Start free plan' });
  await fake.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pricng$/);
  expect(await scene(page)).toBe('warning');
  await expect(talk(page)).toBeFocused(); // the replaced fake control hands focus on, not to Home
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText('Don’t click that. It doesn’t go anywhere.');
  await expect(stage).toHaveAttribute('data-crt-mode', 'conversation');
  await page.clock.runFor(500);
  await talk(page).click();
  await expect(page.locator('[data-buddy-dialogue]')).toContainText('Evergreen made one up');
  await expect(real).toBeVisible();

  await talk(page).click();
  expect(await scene(page)).toBe('removal');
  await page.clock.runFor(500);
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'error');
  for (const text of ['SOURCE OF ANOMALY LOCATED', 'LEGACY RECOVERY SYSTEM DETECTED', 'REMOVAL SCHEDULED', 'TRACE COMPLETE', 'REQUEST /pricng']) {
    await expect(card).toContainText(text);
  }
  const times = await page.evaluate(() => {
    const t = window.BUDDY_STORY.timeline;
    const f = (ms) => new Date(ms).toTimeString().slice(0, 8);
    return { arrival: f(t.arrival), trace: f(t.traceComplete), intervention: f(t.intervention) };
  });
  await expect(card).toContainText(times.arrival);
  await expect(card).toContainText(times.trace);
  await expect(card).not.toContainText(times.intervention); // the pre-arrival intervention stays for Stage 3

  await talk(page).click();
  await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'corrupted');
  await expect(stage).toHaveAttribute('data-signal', 'weak');
  await page.clock.runFor(500);
  await talk(page).click();
  await talk(page).click();
  expect(await scene(page)).toBe('confession');
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText('I need to tell you something...');
  await talk(page).click();
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText('I’m sorry. I can’t remember.');
  await talk(page).click();
  expect(await scene(page)).toBe('decision');
  expect((await state(page)).attackActive).toBe(true);
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');
  const help = page.getByRole('button', { name: 'Help Buddy' });
  await expect(help).toBeVisible();
  await help.click(); // inside the 600 ms guard: a held key cannot choose
  expect(await scene(page)).toBe('decision');
  await page.clock.runFor(600);
  await help.click();
  expect(await scene(page)).toBe('rescue-ready');
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText('You’d stay? …Okay. Then let’s try.');
  // Stage 3 continues from here: the next choice is offered on the same focused button, never Home.
  await expect(talk(page)).toHaveText('What do we do?');
  await expect(talk(page)).not.toHaveAttribute('aria-disabled', /.*/);
  await expect(talk(page)).toBeFocused();
  await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
  expect(await page.evaluate(() => window.__scenes)).toEqual(
    ['conversation', 'disturbance', 'evergreen', 'fabricated', 'warning', 'removal', 'confession', 'decision', 'rescue-ready'],
  );
  await page.clock.runFor(10 * 60_000);
  expect(await scene(page)).toBe('rescue-ready'); // stable boundary for Stage 3
  expect(await bodyText(page)).not.toMatch(forbidden);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  const after = requests.slice(loaded);
  expect(after.filter((r) => ['fetch', 'xhr', 'document'].includes(r.resourceType()))).toEqual([]);
  expect(after.every((r) => r.url().startsWith('http://127.0.0.1:4040/'))).toBe(true);
});

test('choosing to leave at the decision uses genuine navigation', async ({ page }) => {
  await open(page);
  await toScene(page, 'decision');
  const [response] = await Promise.all([page.waitForNavigation(), page.getByRole('link', { name: 'Return home' }).click()]);
  expect(response.status()).toBe(200);
  await expect(page).toHaveURL('http://127.0.0.1:4040/');
});

test('an arbitrary route gets a fictional result without inventing a real destination', async ({ page }) => {
  await open(page, '/nope');
  await toScene(page, 'fabricated');
  const card = page.locator('[data-story-card]');
  await expect(card).toContainText('Everything about “nope”');
  await expect(card).toContainText('This page has always been here.');
  await expect(card).not.toContainText('$49');
  await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
  await card.getByRole('button', { name: 'Continue reading' }).click();
  await expect(page).toHaveURL(/\/nope$/);
  expect(await scene(page)).toBe('warning');
});

test('hostile path text in the fabricated page and log is inert', async ({ page }) => {
  await open(page, '/%3Cimg%20src=x%20onerror=alert(1)%3E');
  await toScene(page, 'removal');
  expect(await page.locator('[data-story-card] img').count()).toBe(0);
  await expect(page.locator('[data-story-card]')).toContainText('REQUEST /<img');
});

test('monitor standby pauses the trace and restores scene, LED and card', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 5; i++) await talk(page).click();
  const power = page.getByRole('button', { name: 'Monitor power' });
  await power.click();
  await page.clock.runFor(60_000);
  expect(await scene(page)).toBe('conversation');
  await expect(page.locator('[data-safety-mount]').getByRole('link', { name: 'Return home' })).toBeVisible();
  await power.click();
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
  await page.clock.runFor(1199);
  expect(await scene(page)).toBe('conversation');
  await page.clock.runFor(1);
  expect(await scene(page)).toBe('disturbance');

  await toScene(page, 'removal');
  await power.click();
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
  await expect(page.locator('[data-story-card]')).toBeHidden();
  await expect(talk(page)).toBeHidden();
  await talk(page).evaluate((b) => b.click()); // a stray activation in standby changes nothing
  expect(await state(page)).toMatchObject({ scene: 'removal', beat: 0 });
  await power.click();
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'error');
  await expect(page.locator('[data-story-card]')).toContainText('REMOVAL SCHEDULED');
});

test('a hidden tab defers the interruption until the visitor returns', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 5; i++) await talk(page).click();
  const setHidden = (hidden) => page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  await setHidden(true);
  await page.clock.runFor(60_000);
  expect(await scene(page)).toBe('conversation');
  await setHidden(false);
  await page.clock.runFor(1200);
  expect(await scene(page)).toBe('disturbance');
});

test('rapid clicks complete the typing line first and never skip a beat', async ({ page }) => {
  await open(page, '/pricng', { motion: 'no-preference' });
  const lines = [];
  await page.evaluate(() => { window.__lines = []; new MutationObserver(() => {
    const t = document.querySelector('[data-buddy-live]').textContent; if (t) window.__lines.push(t);
  }).observe(document.querySelector('[data-buddy-live]'), { childList: true, characterData: true, subtree: true }); });
  for (let i = 0; i < 4; i++) {
    await talk(page).evaluate((b) => { b.click(); b.click(); }); // a double activation: start + complete
    lines.push((await state(page)).beat);
    await page.clock.runFor(50);
  }
  expect(lines).toEqual([0, 1, 2, 3]);
  const announced = [...new Set(await page.evaluate(() => window.__lines))];
  expect(announced.map((l) => l.slice(0, 12))).toEqual(['You stayed? ', 'Everything d', 'Thanks for s', 'Not many peo']);
});

test('responsive moves keep one story state, readable cards and 44 px mobile controls', async ({ page }) => {
  await open(page);
  await toScene(page, 'fabricated');
  await page.evaluate(() => { window.__story = window.BUDDY_STORY; });
  const card = page.locator('[data-story-card]');
  for (const [w, h, inGlass] of [[360, 740, false], [320, 568, false], [390, 844, false], [1917, 918, true], [1366, 768, true]]) {
    await page.setViewportSize({ width: w, height: h });
    await expect(card).toBeVisible();
    expect(await card.evaluate((el) => Boolean(el.closest('.crt-screen-viewport')))).toBe(inGlass);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, window.__story === window.BUDDY_STORY])).toEqual([true, true]);
    expect(await scene(page)).toBe('fabricated');
    await expect(page.locator('[data-story-card]')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Return home' })).toHaveCount(1);
    if (!inGlass) {
      for (const control of [card.getByRole('button', { name: 'Start free plan' }), talk(page), page.getByRole('link', { name: 'Return home' })]) {
        const box = await control.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      expect(await card.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
      await expect(page.locator('.crt-takeover')).toBeVisible();
    }
  }
  const readable = page.getByRole('button', { name: 'Readable view' });
  await readable.click();
  await expect(page.locator('[data-safety-mount] [data-story-card]')).toContainText('$49/month');
  await readable.click();
  await expect(page.locator('[data-crt-interface] [data-story-card]')).toContainText('$49/month');
});

test('reduced motion removes the takeover fade and the typewriter', async ({ page }) => {
  await open(page);
  await toScene(page, 'evergreen');
  expect(await page.locator('.crt-takeover').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await page.clock.runFor(500);
  await talk(page).click();
  await talk(page).click(); // fabricated -> warning by the story choice
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText('Don’t click that. It doesn’t go anywhere.');
  await expect(talk(page)).toHaveText('But it found the page');
});

test('reset returns to the opening with warm light and a normal LED', async ({ page }) => {
  await open(page);
  await toScene(page, 'removal');
  await page.evaluate(() => window.BUDDY_STORY.reset());
  expect(await state(page)).toMatchObject({ scene: 'opening', step: 0, attackActive: false });
  await expect(page.locator('#room-stage')).toHaveAttribute('data-lighting', 'warm');
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
  await expect(page.locator('#room-stage')).toHaveAttribute('data-crt-mode', 'opening');
  await expect(page.getByRole('link', { name: 'Open Pricing' })).toBeVisible();
  await expect(talk(page)).toHaveText('Stay with Buddy');
});

test('static recovery survives an unavailable story.js', async ({ page }) => {
  await page.route('**/assets/js/story.js', (route) => route.abort());
  expect((await page.goto('/a/b/c')).status()).toBe(404);
  await expect(page.locator('[data-safety-mount]').getByRole('link', { name: 'Return home' })).toBeVisible({ timeout: 2000 });
  await expect(page.locator('[data-talk-trigger]')).toBeHidden();
  await expect(page.locator('[data-story-card]')).toBeHidden();
});

test.describe('Stage 2 without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('recovery is static and no story surface is exposed', async ({ page }) => {
    expect((await page.goto('/pricng')).status()).toBe(404);
    await expect(page.locator('a[data-home-link]')).toBeVisible();
    await expect(page.locator('[data-story-card]')).toBeHidden();
    await expect(page.locator('.crt-takeover')).toBeHidden();
    expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/Good news|\$49/);
  });
});

test('keyboard only: Enter on the one story choice walks every scene without ever focusing Home', async ({ page }) => {
  await open(page);
  await talk(page).focus();
  for (let i = 0; i < 40 && (await scene(page)) !== 'rescue-ready'; i++) {
    if ((await state(page)).interruptReady) await page.clock.runFor(21_000);
    else { await page.clock.runFor(700); await page.keyboard.press('Enter'); }
    expect(await page.evaluate(() => document.activeElement.matches('[data-talk-trigger], #recovery'))).toBe(true);
  }
  expect(await scene(page)).toBe('rescue-ready');
  await expect(page).toHaveURL(/\/pricng$/);
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: 'Return home' })).toBeFocused();
});
