import { expect, test } from '@playwright/test';

const talk = (page) => page.locator('[data-talk-trigger]');
const skip = (page) => page.locator('[data-story-skip]');
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const settingsBtn = (page) => page.locator('[data-settings-toggle]');
const settingsPanel = (page) => page.locator('[data-mobile-settings]');
const settingsClose = (page) => page.locator('[data-settings-close]');

async function openMobile(page, size = [390, 844], path = '/pricng?fresh') {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: size[0], height: size[1] });
  const res = await page.goto(path);
  expect(res.status()).toBe(404);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
}

async function advanceTo(page, screen) {
  for (let i = 0; i < 30; i++) {
    const s = await state(page);
    if (s.screen === screen) return;
    if (s.interruptReady) await page.clock.runFor(s.traceRemaining);
    else { await page.clock.runFor(700); await talk(page).click(); }
  }
  throw new Error(`Did not reach ${screen}`);
}

test.describe('Stage 5.4 mobile interface polish', () => {
  for (const [w, h] of [[320, 568], [360, 740], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
    test(`mobile ${w}x${h}: single-row compact toolbar, collapsed Settings by default, 44px targets, zero overflow`, async ({ page }) => {
      await openMobile(page, [w, h]);
      await expect(settingsPanel(page)).toBeHidden();
      await expect(settingsBtn(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('[data-sound-card]')).toBeHidden();
      await expect(page.locator('[data-lang-select]')).toBeHidden();
      await expect(page.locator('[data-recovery-details]')).toBeHidden();

      // Toolbar has all 4 buttons on ONE horizontal row, each >= 44x44 CSS px
      const keys = ['lamp', 'monitor', 'terminal', 'settings'];
      const boxes = [];
      for (const k of keys) {
        const el = page.locator(`[data-room-control="${k}"]`);
        await expect(el).toBeVisible();
        const b = await el.boundingBox();
        expect(b.width, `${k} width at ${w}x${h}`).toBeGreaterThanOrEqual(44);
        expect(b.height, `${k} height at ${w}x${h}`).toBeGreaterThanOrEqual(44);
        boxes.push(b);
      }
      for (const b of boxes) {
        expect(Math.abs(b.y - boxes[0].y), `single horizontal row at ${w}x${h}`).toBeLessThanOrEqual(2);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      // Expand Settings: in-flow panel (not fixed overlay), does not obstruct primary actions
      await settingsBtn(page).click();
      await expect(settingsPanel(page)).toBeVisible();
      await expect(settingsBtn(page)).toHaveAttribute('aria-expanded', 'true');
      await expect(settingsClose(page)).toBeFocused();
      await expect(page.locator('[data-sound-card]')).toBeVisible();
      await expect(page.locator('[data-lang-select]')).toBeVisible();
      await expect(settingsPanel(page).getByRole('button', { name: 'Readable view' })).toBeVisible();
      await expect(page.locator('[data-recovery-details]')).toBeVisible();
      const pos = await settingsPanel(page).evaluate((el) => getComputedStyle(el).position);
      expect(pos).not.toBe('fixed');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      // Close with Escape restores focus to Settings toggle
      await page.keyboard.press('Escape');
      await expect(settingsPanel(page)).toBeHidden();
      await expect(settingsBtn(page)).toHaveAttribute('aria-expanded', 'false');
      await expect(settingsBtn(page)).toBeFocused();
    });
  }

  test('opening/closing Settings mid-game preserves backup selections, memory repairs, sound and language without restarting story', async ({ page }) => {
    await openMobile(page, [390, 844]);
    await advanceTo(page, '11');
    // Terminal shortcut is hidden during attack/rescue scenes
    await expect(page.locator('[data-room-control="terminal"]')).toBeHidden();
    // Toolbar stays single-row with 3 controls (Lamp, Monitor, Settings)
    for (const k of ['lamp', 'monitor', 'settings']) await expect(page.locator(`[data-room-control="${k}"]`)).toBeVisible();

    // Telephone game -> disconnect -> memory repair with 2 blocks repaired
    await page.clock.runFor(700);
    await talk(page).click(); // 12
    await talk(page).click(); // disconnect
    await talk(page).click(); // 13 memory
    await page.locator('[data-memory-block]').nth(2).click();
    await page.locator('[data-memory-block]').nth(9).click();
    expect((await state(page)).repairedCount).toBe(2);

    // Open Settings, toggle sound ON and switch to Tamil, close Settings -> memory repairs preserved!
    await settingsBtn(page).click();
    await page.locator('[data-sound-card]').click();
    await page.locator('[data-lang-select]').selectOption('ta');
    await settingsClose(page).click();
    expect(await state(page)).toMatchObject({ screen: '13', repairedCount: 2, lineDisconnected: true });
    expect((await page.evaluate(() => window.BUDDY_AUDIO.getState())).enabled).toBe(true);
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('ta');

    // Advance to Backup, select 2 files, open/close Settings -> selections preserved!
    await skip(page).click(); // 14
    await page.clock.runFor(700);
    await talk(page).click(); // 15 backup
    await page.locator('.bk-row input[value="PERSONALITY.SYS"]').check();
    await page.locator('.bk-row input[value="VISITOR_0404.DAT"]').check();
    await settingsBtn(page).click();
    await page.locator('[data-lang-select]').selectOption('hi');
    await settingsClose(page).click();
    expect((await state(page)).selection).toEqual(['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('hi');

    // Complete backup -> REASON.TXT -> Ending B
    await page.locator('.bk-write').click();
    await talk(page).click(); // 16 REASON.TXT
    expect((await state(page)).screen).toBe('16');
    await talk(page).click(); // 17B
    expect((await state(page)).screen).toBe('17B');
    // Terminal shortcut reappears cleanly in Ending B
    await expect(page.locator('[data-room-control="terminal"]')).toBeVisible();
  });

  test('desktop bar shows only sound and language with a 16px right inset', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/pricng?fresh');
    await page.waitForFunction(() => window.BUDDY_STORY);
    await expect(page.locator('.recovery__room-controls')).toBeHidden();
    await expect(settingsBtn(page)).toBeHidden();
    await expect(page.locator('.mobile-settings__header')).toBeHidden();
    await expect(page.locator('[data-sound-card]')).toBeVisible();
    await expect(page.locator('[data-lang-select]')).toBeVisible();
    await expect(page.locator('[data-readable-toggle]')).toBeHidden();
    await expect(page.locator('.safety__tools button:visible, .safety__tools select:visible')).toHaveCount(2);
    const language = await page.locator('[data-lang-select]').boundingBox();
    expect(1366 - language.x - language.width).toBeCloseTo(16, 0);
    const safety = await page.locator('.safety').boundingBox();
    expect(safety.height).toBeCloseTo(30, 0);
  });
});
