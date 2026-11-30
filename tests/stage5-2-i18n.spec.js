import { expect, test } from '@playwright/test';
import { MESSAGES, SUPPORTED_LOCALES, t } from '../site/assets/js/i18n.js';

const talk = (page) => page.locator('[data-talk-trigger]');
const skip = (page) => page.locator('[data-story-skip]');
const state = (page) => page.evaluate(() => window.BUDDY_STORY.getState());
const dialogue = (page) => page.locator('[data-buddy-dialogue]');
const selectLang = async (page, locale) => {
  const toggle = page.locator('[data-settings-toggle]');
  const panel = page.locator('[data-mobile-settings]');
  const openedHere = (await toggle.isVisible()) && (await panel.isHidden());
  if (openedHere) await toggle.click();
  await page.locator('[data-lang-select]').selectOption(locale);
  if (openedHere) await page.locator('[data-settings-close]').click();
};

async function open(page, path = '/pricng?fresh', { size = [1366, 768], motion = 'reduce' } = {}) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: motion });
  await page.setViewportSize({ width: size[0], height: size[1] });
  const res = await page.goto(path);
  expect(res.status()).toBe(404);
  await page.waitForFunction(() => window.BUDDY_STORY);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  return res;
}

async function advanceTo(page, targetScreen) {
  for (let i = 0; i < 30; i++) {
    const s = await state(page);
    if (s.screen === targetScreen) return;
    if (s.interruptReady) await page.clock.runFor(s.traceRemaining);
    else {
      await page.clock.runFor(700);
      await talk(page).click();
    }
  }
  throw new Error(`Did not reach screen ${targetScreen}`);
}

async function measureGeometry(page) {
  return page.evaluate(() => {
    const rect = (sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    return {
      scene: rect('.scene'),
      stage: rect('[data-room-stage]'),
      controls: rect('[data-room-controls]'),
      crt: rect('.crt-screen-viewport'),
      face: rect('#buddy-face-svg'),
      safety: rect('.safety'),
      terminalPlacement: document.querySelector('#room-stage').dataset.terminalPlacement,
      dialoguePlacement: document.querySelector('#room-stage').dataset.dialoguePlacement,
      readablePressed: document.querySelector('[data-readable-toggle]').getAttribute('aria-pressed'),
      panelInGlass: Boolean(document.querySelector('.crt-screen-viewport #recovery')),
      overflowX: document.documentElement.scrollWidth > innerWidth,
      overflowY: document.documentElement.scrollHeight > innerHeight,
    };
  });
}

test.describe('Stage 5.2 translation catalog integrity', () => {
  test('zero missing or extra keys across en, ta, hi and placeholders stay aligned', () => {
    const enKeys = Object.keys(MESSAGES.en).sort();
    expect(enKeys.length).toBeGreaterThan(100);
    for (const locale of SUPPORTED_LOCALES) {
      expect(Object.keys(MESSAGES[locale]).sort()).toEqual(enKeys);
      for (const key of enKeys) {
        const val = MESSAGES[locale][key];
        expect(typeof val).toBe('string');
        if (key === 'storyNote') {
          expect(val).toBe('');
        } else {
          expect(val.trim().length, `${locale}.${key} should be non-empty`).toBeGreaterThan(0);
        }
        const enVars = [...MESSAGES.en[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
        const locVars = [...val.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
        expect(locVars, `${locale}.${key} placeholders`).toEqual(enVars);
      }
    }
  });

  test('self-hosted Noto Sans Tamil and Devanagari fonts load with 200 and font/woff2 MIME', async ({ request }) => {
    for (const path of [
      '/assets/fonts/noto-sans-tamil-400.woff2',
      '/assets/fonts/noto-sans-tamil-600.woff2',
      '/assets/fonts/noto-sans-devanagari-400.woff2',
      '/assets/fonts/noto-sans-devanagari-600.woff2',
    ]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('font/woff2');
    }
  });
});

test.describe('Stage 5.2 desktop visual parity across EN / TA / HI', () => {
  for (const [w, h] of [[1024, 576], [1366, 768], [1917, 918], [1920, 1080]]) {
    test(`desktop ${w}x${h}: switching to Tamil and Hindi preserves exact room, CRT and face geometry`, async ({ page }) => {
      await open(page, '/pricng?fresh', { size: [w, h] });
      const en = await measureGeometry(page);
      expect(en.terminalPlacement).toBe('screen');
      expect(en.panelInGlass).toBe(true);
      expect(en.readablePressed).toBe('false');
      expect(en.overflowX).toBe(false);
      expect(en.overflowY).toBe(false);

      for (const locale of ['ta', 'hi']) {
        await selectLang(page, locale);
        await page.evaluate(() => document.fonts.ready);
        const cur = await measureGeometry(page);
        expect(cur.terminalPlacement).toBe('screen');
        expect(cur.dialoguePlacement).toBe('screen');
        expect(cur.panelInGlass).toBe(true);
        expect(cur.readablePressed).toBe('false');
        expect(cur.overflowX).toBe(false);
        expect(cur.overflowY).toBe(false);
        for (const region of ['scene', 'stage', 'controls', 'crt', 'face', 'safety']) {
          for (const axis of ['x', 'y', 'width', 'height']) {
            expect(cur[region][axis], `${locale} ${region}.${axis} at ${w}x${h}`).toBeCloseTo(en[region][axis], 0);
          }
        }
        await expect(page).toHaveTitle('404 – Not Found');
        await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
        await expect(page.locator('h1')).toHaveAttribute('lang', 'en');
        expect(await page.evaluate(() => document.documentElement.lang)).toBe(locale);
      }

      // Advance into dialogue and verify Buddy's line stays inside the CRT for Tamil & Hindi
      await selectLang(page, 'ta');
      await talk(page).click();
      await expect(page.locator('.crt-screen-viewport [data-buddy-dialogue]')).toContainText(t('s02Line', 'ta'));
      expect((await measureGeometry(page)).panelInGlass).toBe(true);

      await selectLang(page, 'hi');
      await expect(page.locator('.crt-screen-viewport [data-buddy-dialogue]')).toContainText(t('s02Line', 'hi'));
      expect((await measureGeometry(page)).panelInGlass).toBe(true);
    });
  }

  test('Readable view stays an independent accessibility toggle in Tamil and Hindi', async ({ page }) => {
    await open(page, '/pricng?fresh', { size: [390, 844] });
    await page.locator('[data-settings-toggle]').click();
    await selectLang(page, 'ta');
    await talk(page).click();
    const toggle = page.locator('[data-readable-toggle]');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-crt-dialogue-slot] [data-buddy-dialogue]')).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-safety-mount] [data-buddy-dialogue]')).toBeVisible();
    await selectLang(page, 'hi');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-crt-dialogue-slot] [data-buddy-dialogue]')).toBeVisible();
  });
});

test.describe('Stage 5.2 live language switching without losing state', () => {
  test('switching languages across dialogue, Evergreen, telephone, memory repair, backup, preview, REASON.TXT and terminal preserves all progress', async ({ page }) => {
    await open(page, '/pricng?fresh', { size: [1366, 768] });
    // Turn audio on to verify preference survives language switches
    await page.locator('[data-sound-card]').click();
    expect((await page.evaluate(() => window.BUDDY_AUDIO.getState())).enabled).toBe(true);

    // Screen 04 + active trace timer
    await advanceTo(page, '04');
    await talk(page).click();
    const beforeTrace = await state(page);
    expect(beforeTrace.interruptReady).toBe(true);
    await selectLang(page, 'ta');
    await expect(dialogue(page)).toHaveText(t('s04Line', 'ta'));
    await expect(talk(page)).toHaveText(t('checkingConnection', 'ta'));
    expect((await state(page)).screen).toBe('04');
    expect((await state(page)).interruptReady).toBe(true);
    expect((await state(page)).traceRemaining).toBe(beforeTrace.traceRemaining);

    // Screen 06 Evergreen takeover
    await advanceTo(page, '06');
    await selectLang(page, 'hi');
    await expect(page.locator('[data-story-card]')).toContainText(t('s06FreeTagline', 'hi'));
    await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
    await expect(page.locator('a[data-home-link]')).toHaveAttribute('href', '/');
    expect((await state(page)).screen).toBe('06');

    // Screen 10 decision ("Don't save me" preserved in EN, translated in TA/HI)
    await advanceTo(page, '10');
    await expect(dialogue(page)).toHaveText(t('s10Line', 'hi'));
    await selectLang(page, 'ta');
    await expect(dialogue(page)).toHaveText(t('s10Line', 'ta'));
    await selectLang(page, 'en');
    await expect(dialogue(page)).toHaveText("You should go home now. The real pages still work. Don't save me.");

    // Screen 12 Telephone game: switch while connected, then disconnect, then switch again
    await advanceTo(page, '11');
    await page.clock.runFor(700);
    await talk(page).click();
    expect((await state(page)).screen).toBe('12');
    await selectLang(page, 'ta');
    await expect(page.locator('.line')).toContainText(t('s12Connected', 'ta'));
    await talk(page).click();
    expect((await state(page)).lineDisconnected).toBe(true);
    await expect(page.locator('.line')).toContainText(t('s12Disconnected', 'ta'));
    await expect(dialogue(page)).toHaveText(t('s12Reply', 'ta'));
    await selectLang(page, 'hi');
    expect((await state(page)).lineDisconnected).toBe(true);
    await expect(page.locator('.line')).toContainText(t('s12Disconnected', 'hi'));
    await expect(dialogue(page)).toHaveText(t('s12Reply', 'hi'));
    await expect(talk(page)).toHaveText(t('s12ChoiceNext', 'hi'));

    // Screen 13 Memory repair: repair 3 blocks, switch languages, verify count & block states preserved
    await talk(page).click();
    expect((await state(page)).screen).toBe('13');
    const blocks = page.locator('[data-memory-block]');
    for (const idx of [2, 9, 13]) await blocks.nth(idx).click();
    expect((await state(page)).repairedCount).toBe(3);
    await selectLang(page, 'ta');
    expect((await state(page)).repairedCount).toBe(3);
    await expect(page.locator('.memory-status')).toContainText('3 / 6');
    await expect(blocks.nth(2)).toHaveAttribute('data-state', 'repaired');
    await expect(blocks.nth(22)).toHaveAttribute('data-state', 'damaged');
    for (const idx of [22, 28, 33]) await blocks.nth(idx).click();
    await expect(dialogue(page)).toHaveText(t('s13Reply', 'ta'));

    // Screen 15 Backup utility: check 2 files, open preview, switch languages -> selection + preview preserved!
    await talk(page).click(); // 14
    await page.clock.runFor(700);
    await talk(page).click(); // 15
    expect((await state(page)).screen).toBe('15');
    await page.locator('.bk-row input[value="PERSONALITY.SYS"]').check();
    await page.locator('.bk-row input[value="VISITOR_0404.DAT"]').check();
    await page.locator('[data-preview="PERSONALITY.SYS"]').click();
    await expect(page.locator('.bk-preview')).toBeVisible();
    await selectLang(page, 'hi');
    await expect(page.locator('.bk-preview')).toBeVisible();
    await expect(page.locator('.bk-reaction')).toContainText(t('prevPersonalityReact', 'hi'));
    await page.locator('.bk-back').click();
    expect((await state(page)).selection).toEqual(['PERSONALITY.SYS', 'VISITOR_0404.DAT']);
    await expect(page.locator('.bk-status')).toContainText('1,040 KB');

    // Commit backup -> Screen 16 REASON.TXT -> switch languages and preserve exact timestamps
    await page.locator('.bk-write').click();
    await talk(page).click();
    expect((await state(page)).screen).toBe('16');
    const s16 = await state(page);
    const fmt = (ms) => page.evaluate((m) => new Date(m).toTimeString().slice(0, 8), ms);
    const interventionTime = await fmt(s16.timeline.intervention);
    await selectLang(page, 'ta');
    await expect(page.locator('.bk-reason')).toContainText(interventionTime);
    await expect(page.locator('.bk-reason')).toContainText('CONTINUE? [Y/N]\n> Y');
    await expect(page.locator('.bk-reason')).toContainText('Buddy அழுத்திய Y: ' + interventionTime);

    // Audio preference & tab title survived the whole journey
    expect((await page.evaluate(() => window.BUDDY_AUDIO.getState())).enabled).toBe(true);
    await expect(page).toHaveTitle('404 – Not Found');
  });

  test('grapheme-safe typewriter never breaks Tamil or Devanagari clusters mid-animation', async ({ page }) => {
    for (const [locale, expected] of [
      ['ta', t('s02Line', 'ta')],
      ['hi', t('s02Line', 'hi')],
    ]) {
      await open(page, '/pricng?fresh', { size: [1366, 768], motion: 'no-preference' });
      await selectLang(page, locale);
      await talk(page).click();
      // Step partway through typing and ensure no stray lone combining mark starts a new slice
      for (let tick = 0; tick < 8; tick++) {
        await page.clock.runFor(60);
        const partial = await dialogue(page).textContent();
        expect(expected.startsWith(partial)).toBe(true);
        // Next character in full string must never be a Tamil/Devanagari combining mark split away from its base
        if (partial.length < expected.length) {
          const nextCode = expected.codePointAt(partial.length);
          const isCombiningMark =
            (nextCode >= 0x0b82 && nextCode <= 0x0b83) ||
            (nextCode >= 0x0bbe && nextCode <= 0x0bcd) ||
            nextCode === 0x0bd7 ||
            (nextCode >= 0x0900 && nextCode <= 0x0903) ||
            (nextCode >= 0x093a && nextCode <= 0x094f) ||
            (nextCode >= 0x0951 && nextCode <= 0x0957) ||
            (nextCode >= 0x0962 && nextCode <= 0x0963);
          expect(isCombiningMark, `split combining mark U+${nextCode.toString(16)} in ${locale}`).toBe(false);
        }
      }
      await talk(page).click(); // Finish line
      await expect(dialogue(page)).toHaveText(expected);
    }
  });
});

test.describe('Stage 5.2 all four endings & mobile parity in Tamil and Hindi', () => {
  for (const locale of ['ta', 'hi']) {
    test(`${locale}: endings A, B, C, D and returning views localize cleanly`, async ({ page }) => {
      // Ending A (returning)
      await open(page, '/pricng?fresh', { size: [1366, 768] });
      await page.evaluate(() => {
        localStorage.setItem('buddy404.outcome', JSON.stringify({ schemaVersion: 1, completedEnding: 'A', selectedMemoryIds: [], hasCompletedRescue: false }));
      });
      await page.goto('/pricng');
      await page.waitForFunction(() => window.BUDDY_STORY);
      await selectLang(page, locale);
      await expect(page.locator('.bk-returning')).toHaveText(t('endAText', locale));

      // Ending B
      await open(page, '/pricng?fresh', { size: [1366, 768] });
      await selectLang(page, locale);
      await advanceTo(page, '11');
      await skip(page).click(); // 13
      await skip(page).click(); // 14
      await page.clock.runFor(700);
      await talk(page).click(); // 15
      await page.locator('.bk-row input[value="PERSONALITY.SYS"]').check();
      await page.locator('.bk-row input[value="VISITOR_0404.DAT"]').check();
      await page.locator('.bk-write').click();
      await talk(page).click(); // 16
      await talk(page).click(); // 17B
      await expect(dialogue(page)).toHaveText(t('endBLine', locale));

      // Ending C
      await open(page, '/pricng?fresh', { size: [1366, 768] });
      await selectLang(page, locale);
      await advanceTo(page, '11');
      await skip(page).click();
      await skip(page).click();
      await page.clock.runFor(700);
      await talk(page).click();
      await page.locator('.bk-row input[value="PERSONALITY.SYS"]').check();
      await page.locator('.bk-write').click();
      await talk(page).click();
      await talk(page).click();
      await expect(dialogue(page)).toHaveText(t('endCLine', locale));

      // Ending D
      await open(page, '/pricng?fresh', { size: [1366, 768] });
      await selectLang(page, locale);
      await advanceTo(page, '11');
      await skip(page).click();
      await skip(page).click();
      await page.clock.runFor(700);
      await talk(page).click();
      await page.locator('.bk-row input[value="JOKES.TXT"]').check();
      await page.locator('.bk-write').click();
      await talk(page).click();
      await talk(page).click();
      await expect(page.locator('[data-story-card]')).toContainText(t('endDTitle', locale));
      await expect(page.locator('[data-story-card]')).toContainText(t('endDMissing', locale));
      await expect(page.locator('.bk-saved li')).toHaveText(['JOKES.TXT']);
    });

    for (const [w, h] of [[320, 568], [360, 740], [390, 844]]) {
      test(`${locale} mobile ${w}x${h}: zero overflow, 44px targets, and Noto script font loaded`, async ({ page }) => {
        await open(page, '/pricng?fresh', { size: [w, h] });
        await selectLang(page, locale);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        for (const sel of ['a[data-home-link]', '[data-talk-trigger]']) {
          const box = await page.locator(sel).boundingBox();
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        const expectedFont = locale === 'ta' ? 'Noto Sans Tamil' : 'Noto Sans Devanagari';
        const loaded = await page.evaluate((fam) => [...document.fonts].some((f) => f.family.replace(/"/g, '') === fam && f.status === 'loaded'), expectedFont);
        expect(loaded, `${expectedFont} should load for ${locale}`).toBe(true);
      });
    }
  }
});
