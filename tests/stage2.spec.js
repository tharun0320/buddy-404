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
  await expect(page.getByRole('link', { name: 'Did you mean /pricing/?' })).toHaveAttribute('href', '/pricing/');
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
  for (let i = 0; i < 4; i++) await talk(page).click();
  const { timeline, interruptReady } = await state(page);
  expect(interruptReady).toBe(true);
  expect(timeline.intervention).toBe(timeline.arrival - 1000);
  expect(timeline.traceComplete).toBe(timeline.arrival + 20_000);
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText(/just in case someone takes a wrong turn\.$/);
  await expect(talk(page)).toHaveAttribute('aria-disabled', 'true');
  await talk(page).evaluate((button) => button.click()); // waiting: no skip
  const remaining = (await state(page)).traceRemaining;
  expect(remaining).toBeGreaterThan(0);
  await page.clock.runFor(remaining - 1);
  expect(await scene(page)).toBe('conversation');
  await page.clock.runFor(1);
  expect(await scene(page)).toBe('disturbance');
  await expect(page.locator('#room-stage')).toHaveAttribute('data-lighting', 'dim');
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
  await expect(page.locator('[data-story-card]')).toContainText('INCOMING CONNECTION: EVERGREEN');
  await expect(talk(page)).not.toHaveAttribute('aria-disabled', /.*/);
  await page.clock.runFor(60_000);
  expect(await state(page)).toMatchObject({ scene: 'disturbance', beat: 0 });
});

test('an elapsed trace still waits for the visitor to acknowledge Buddy’s purpose', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 3; i++) await talk(page).click();
  await page.clock.runFor(25_000);
  expect(await state(page)).toMatchObject({ screen: '04', interruptReady: false, traceRemaining: 0 });
  await talk(page).click();
  expect(await scene(page)).toBe('disturbance');
});

test('the full attack uses one simulated result, guards light changes and keeps the reveal hidden', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request));
  await open(page);
  const loaded = requests.length;
  await page.evaluate(() => {
    window.__scenes = [];
    window.addEventListener('buddy:story-scene', (event) => window.__scenes.push(event.detail.scene));
  });
  const stage = page.locator('#room-stage');
  const card = page.locator('[data-story-card]');
  const dialogue = page.locator('[data-buddy-dialogue]');
  await toScene(page, 'evergreen');
  await expect(stage).toHaveAttribute('data-crt-mode', 'takeover');
  await expect(stage).toHaveAttribute('data-lighting', 'sterile');
  await expect(page.locator('.crt-screen-viewport [data-story-card]')).toContainText('EVERGREEN AI');
  for (const copy of ['Good news!', 'FREE PLAN', '$49/month', 'Fictional Evergreen simulation']) {
    await expect(card).toContainText(copy);
  }
  await expect(page.locator('[data-buddy-live]')).toContainText('Good news!');
  await expect(page).toHaveTitle('404 – Not Found');
  await expect(page.getByRole('heading', { name: '404: NOT FOUND' })).toHaveCount(1);
  await expect(card.locator('a')).toHaveCount(0);
  await expect(page.locator('[data-suggestions] a')).toHaveAttribute('href', '/pricing/');
  await expect(page.locator('[data-suggestions] a')).toBeVisible();
  await talk(page).click(); // the 500 ms light-switch guard prevents this activation
  expect(await scene(page)).toBe('evergreen');
  await page.clock.runFor(10 * 60_000);
  expect(await scene(page)).toBe('evergreen');
  await talk(page).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/[/]pricng$/);
  expect(await scene(page)).toBe('warning');
  await expect(talk(page)).toBeFocused();
  await expect(dialogue).toHaveText("Don't click that! It made the whole page up. It's charging you for being free.");
  await expect(stage).toHaveAttribute('data-crt-mode', 'conversation');
  await page.clock.runFor(500);
  await talk(page).click();
  expect(await scene(page)).toBe('removal');
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'error');
  for (const copy of ['SYSTEM: BUDDY v0.1', 'ISSUE: INTERFERING WITH RECOVERY', 'ACTION: PERMANENT DECOMMISSION']) {
    await expect(card).toContainText(copy);
  }
  await expect(card).not.toContainText(/TRACE COMPLETE|VISITOR ARRIVED/);
  await page.clock.runFor(500);
  await talk(page).click();
  await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', 'corrupted');
  await expect(stage).toHaveAttribute('data-signal', 'weak');
  await expect(dialogue).toHaveText("I need to tell you something... I'm sorry. I can't remember.");
  await page.clock.runFor(500);
  await talk(page).click();
  expect(await scene(page)).toBe('decision');
  expect((await state(page)).attackActive).toBe(true);
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '/');
  await expect(talk(page)).toHaveText('Help Buddy');
  await talk(page).click(); // guard prevents a held key from making the decision
  expect(await scene(page)).toBe('decision');
  await page.clock.runFor(600);
  await talk(page).click();
  expect(await scene(page)).toBe('rescue-ready');
  await expect(talk(page)).toHaveText('Inspect connection');
  await expect(talk(page)).toBeFocused();
  await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
  expect(await page.evaluate(() => window.__scenes)).toEqual(
    ['conversation', 'disturbance', 'evergreen', 'warning', 'removal', 'confession', 'decision', 'rescue-ready'],
  );
  await page.clock.runFor(10 * 60_000);
  expect(await scene(page)).toBe('rescue-ready');
  expect(await bodyText(page)).not.toMatch(forbidden);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  const after = requests.slice(loaded);
  expect(after.filter((request) => ['fetch', 'xhr', 'document'].includes(request.resourceType()))).toEqual([]);
  expect(after.every((request) => request.url().startsWith('http://127.0.0.1:4040/'))).toBe(true);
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
  await toScene(page, 'evergreen');
  const card = page.locator('[data-story-card]');
  await expect(card).toContainText('Original source: unavailable.');
  await expect(card).toContainText('Confidence: 100%.');
  await expect(card).not.toContainText('$49');
  await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
  await page.clock.runFor(500);
  await talk(page).click();
  await expect(page).toHaveURL(/\/nope$/);
  expect(await scene(page)).toBe('warning');
  await expect(page.locator('[data-buddy-dialogue]')).toContainText('Apparently, being wrong is fine if you sound confident.');
});

test('hostile path text never enters the simulated system content', async ({ page }) => {
  await open(page, '/%3Cimg%20src=x%20onerror=alert(1)%3E');
  await toScene(page, 'removal');
  expect(await page.locator('[data-story-card] img').count()).toBe(0);
  await expect(page.locator('[data-story-card]')).not.toContainText('<img');
});

test('monitor standby pauses the trace and restores scene, LED and card', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 4; i++) await talk(page).click();
  const power = page.getByRole('button', { name: 'Monitor power' });
  await power.click();
  await page.clock.runFor(60_000);
  expect(await scene(page)).toBe('conversation');
  await expect(page.locator('[data-safety-mount] #recovery')).toHaveCount(0);
  await power.click();
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
  await page.clock.runFor((await state(page)).traceRemaining - 1);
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
  await expect(page.locator('[data-story-card]')).toContainText('ACTION: PERMANENT DECOMMISSION');
});

test('a hidden tab defers the interruption until the visitor returns', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 4; i++) await talk(page).click();
  const setHidden = (hidden) => page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  await setHidden(true);
  await page.clock.runFor(60_000);
  expect(await scene(page)).toBe('conversation');
  await setHidden(false);
  await page.clock.runFor((await state(page)).traceRemaining);
  expect(await scene(page)).toBe('disturbance');
});

test('rapid clicks complete the typing line first and never skip a beat', async ({ page }) => {
  await open(page, '/pricng', { motion: 'no-preference' });
  const lines = [];
  await page.evaluate(() => { window.__lines = []; new MutationObserver(() => {
    const t = document.querySelector('[data-buddy-live]').textContent; if (t) window.__lines.push(t);
  }).observe(document.querySelector('[data-buddy-live]'), { childList: true, characterData: true, subtree: true }); });
  for (let i = 0; i < 3; i++) {
    await talk(page).evaluate((b) => { b.click(); b.click(); }); // a double activation: start + complete
    lines.push((await state(page)).beat);
    await page.clock.runFor(50);
  }
  expect(lines).toEqual([0, 1, 2]);
  const announced = [...new Set(await page.evaluate(() => window.__lines))];
  expect(announced.map((l) => l.slice(0, 12))).toEqual(['You stayed? ', "I'm Buddy. I", 'I help lost ']);
});

test('responsive moves keep one story state, readable cards and 44 px mobile controls', async ({ page }) => {
  await open(page);
  await toScene(page, 'evergreen');
  await page.evaluate(() => { window.__story = window.BUDDY_STORY; });
  const card = page.locator('[data-story-card]');
  for (const [w, h, inGlass] of [[360, 740, false], [320, 568, false], [390, 844, false], [1917, 918, true], [1366, 768, true]]) {
    await page.setViewportSize({ width: w, height: h });
    await expect(card).toBeVisible();
    expect(await card.evaluate((el) => Boolean(el.closest('.crt-screen-viewport')))).toBe(inGlass);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, window.__story === window.BUDDY_STORY])).toEqual([true, true]);
    expect(await scene(page)).toBe('evergreen');
    await expect(page.locator('[data-story-card]')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Return home' })).toHaveCount(1);
    if (!inGlass) {
      for (const control of [talk(page), page.getByRole('link', { name: 'Return home' })]) {
        const box = await control.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      expect(await card.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
      await expect(page.locator('.crt-takeover')).toBeVisible();
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-settings-toggle]').click();
  const readable = page.getByRole('button', { name: 'Readable view' });
  await readable.click();
  await expect(page.locator('[data-safety-mount] [data-story-card]')).toContainText('$49/month');
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator('[data-readable-toggle]')).toBeHidden();
  await expect(page.locator('[data-crt-interface] [data-story-card]')).toContainText('$49/month');
});

test('reduced motion removes the takeover fade and the typewriter', async ({ page }) => {
  await open(page);
  await toScene(page, 'evergreen');
  expect(await page.locator('.crt-takeover').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await page.clock.runFor(500);
  await talk(page).click();
  await expect(page.locator('[data-buddy-dialogue]')).toHaveText("Don't click that! It made the whole page up. It's charging you for being free.");
  await expect(talk(page)).toHaveText('Why would it do that?');
});

test('reset returns to the opening with warm light and a normal LED', async ({ page }) => {
  await open(page);
  await toScene(page, 'removal');
  await page.evaluate(() => window.BUDDY_STORY.reset());
  expect(await state(page)).toMatchObject({ scene: 'opening', step: 0, attackActive: false });
  await expect(page.locator('#room-stage')).toHaveAttribute('data-lighting', 'warm');
  await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
  await expect(page.locator('#room-stage')).toHaveAttribute('data-crt-mode', 'opening');
  await expect(page.getByRole('link', { name: 'Did you mean /pricing/?' })).toBeVisible();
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
