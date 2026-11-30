import { expect, test } from '@playwright/test';

const heading = '404: NOT FOUND';
const intro = [
  ['happy', 'You stayed? Most people leave before I finish blinking.'],
  ['happy', "I'm Buddy. I've been here since 1995. My last update came on a floppy disk."],
  ['neutral', 'I help lost visitors find their way home. I leave the lamp on, just in case someone takes a wrong turn.'],
];

test('opening keeps one suggestion and discloses the pathname and directory in Readable view', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  expect((await page.goto('/pricng?audit=excluded#ignored')).status()).toBe(404);
  const glass = page.locator('.crt-screen-viewport');
  await expect(glass.getByRole('heading', { name: heading })).toBeVisible();
  await expect(glass.getByText("The page you're looking for isn't here.")).toBeVisible();
  await expect(glass.locator('[data-requested-path]')).toBeHidden({ timeout: 1000 });
  await expect(glass.getByRole('button', { name: 'Stay with Buddy' })).toBeVisible();
  await expect(glass.getByRole('link', { name: 'Return home' })).toBeInViewport();
  const suggestion = glass.getByRole('link', { name: 'Did you mean /pricing/?', exact: true });
  await expect(suggestion).toHaveAttribute('href', '/pricing/');
  await expect(glass.locator('[data-suggestions] a')).toHaveCount(1);
  await expect(glass.getByRole('navigation')).toHaveCount(0);
  await expect(page.locator('[data-safety-mount] .recovery')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Return home' })).toHaveCount(1);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(glass.getByRole('link', { name: 'Return home' })).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-settings-toggle]').click();
  await page.getByRole('button', { name: 'Readable view' }).click();
  await expect(page.locator('[data-mobile-settings] [data-requested-path]')).toHaveText('/pricng');
  await expect(page.locator('[data-mobile-settings] [data-requested-path]')).toBeVisible();
  const directory = page.locator('[data-mobile-settings]').getByRole('navigation', { name: 'Evergreen directory' });
  await expect(directory.getByRole('link')).toHaveCount(3);
  await expect(directory.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact/');
  await page.setViewportSize({ width: 1366, height: 768 });
  const [result] = await Promise.all([page.waitForNavigation(), suggestion.click()]);
  expect(result.status()).toBe(200);
  await expect(page).toHaveURL(/\/pricing\/$/);
});

test('intro lines, expressions and stay events use the same terminal after standby', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/pricng');
  const glass = page.locator('.crt-screen-viewport');
  const talk = page.locator('[data-talk-trigger]');
  const power = page.getByRole('button', { name: 'Monitor power' });
  await page.evaluate(() => {
    window.auditStay = [];
    window.addEventListener('buddy:stay-requested', (event) => window.auditStay.push(event.detail));
  });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter'); // the skip link focuses the in-glass terminal
  await page.keyboard.press('Tab');
  for (const [expression, line] of intro) {
    await talk.click();
    await expect(glass.locator('[data-buddy-dialogue]')).toHaveText(line, { timeout: 2000 });
    await expect(glass.getByRole('link', { name: /Did you mean \/pricing\// })).toHaveCount(0);
    await expect(glass.getByRole('link', { name: 'Return home' })).toBeVisible();
    await expect(glass.getByRole('heading', { name: heading })).toHaveCount(1);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', expression);
    await expect(page.getByText('Oh! There you are.', { exact: false })).toHaveCount(0);
    await expect(page.locator('[data-buddy-dialogue]')).toHaveCount(1);
    expect(await glass.locator('[data-dialogue-line]').evaluate((el) => el.scrollHeight)).toBeLessThanOrEqual(
      await glass.locator('[data-dialogue-line]').evaluate((el) => el.clientHeight),
    );
    expect(await page.locator('.scene, #room-stage, .crt-screen-viewport').evaluateAll(
      (layers) => layers.every((el) => el.scrollTop === 0 && el.scrollLeft === 0),
    )).toBe(true);
    const poweredPosition = await power.boundingBox();
    await power.click();
    await expect(page.locator('[data-room-stage]')).toHaveAttribute('data-crt-mode', 'standby');
    expect(await power.boundingBox()).toEqual(poweredPosition);
    await expect(glass.getByRole('link')).toHaveCount(0);
    await expect(talk).toBeHidden();
    await expect(page.locator('[data-safety-mount] #recovery')).toHaveCount(0);
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'standby');
    await power.click();
    await expect(page.locator('[data-power-led]')).toHaveAttribute('data-power-state', 'normal');
    await expect(glass.locator('[data-buddy-dialogue]')).toHaveText(line);
    await expect(page.locator('[data-buddy-face]')).toHaveAttribute('data-expression', expression);
  }
  expect(await page.evaluate(() => window.auditStay)).toEqual(
    [1, 2, 3].map((step) => ({ step, requestedPath: '/pricng' })),
  );
});

test('the same focused Home and dialogue survive responsive and readable view moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/nope');
  await page.locator('[data-talk-trigger]').click();
  const home = page.getByRole('link', { name: 'Return home' });
  await home.focus();
  for (const [width, height, mount, dialogueInGlass] of [
    [320,568,'[data-safety-mount]',false], [390,844,'[data-safety-mount]',true],
    [844,390,'[data-safety-mount]',false], [1366,768,'[data-crt-interface]',true],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(mount).getByRole('link', { name: 'Return home' })).toBeFocused({ timeout: 2000 });
    const dialogue = page.locator('[data-buddy-dialogue]');
    await expect(dialogue).toHaveText(intro[0][1]);
    // the media-query change that re-mounts the line can land after the focus check
    await expect.poll(() => dialogue.evaluate((el) => Boolean(el.closest('.crt-screen-viewport')))).toBe(dialogueInGlass);
    await expect(home).toHaveCount(1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-settings-toggle]').click();
  const toggle = page.getByRole('button', { name: 'Readable view' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-safety-mount] [data-buddy-dialogue]')).toHaveText(intro[0][1]);
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator('[data-readable-toggle]')).toBeHidden();
  await expect(page.locator('[data-crt-interface] [data-buddy-dialogue]')).toHaveText(intro[0][1]);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(page.locator('[data-crt-dialogue-slot] [data-buddy-dialogue]')).toHaveText(intro[0][1]);
});

test('long missing paths stay intact in readable view and recovery stays real', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/%ZZ/' + 'longsegment-'.repeat(40) + '?audit=secret#hidden');
  await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
  const toggle = page.getByRole('button', { name: 'Readable view' });
  await page.locator('[data-settings-toggle]').click();
  await toggle.click({ timeout: 2000 });
  const requested = page.locator('[data-mobile-settings] [data-requested-path]');
  await expect(requested).toHaveText(/^\/%ZZ\/longsegment-.*…$/);
  expect((await requested.textContent()).length).toBe(120);
  expect(await requested.evaluate((el) => el.getBoundingClientRect().right <= el.parentElement.getBoundingClientRect().right)).toBe(true);
  await expect(page.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact/');
});


test('mobile details expand by keyboard and displaced directory focus returns to the single Home link', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/abut');
  await expect(page.getByRole('link', { name: /Did you mean \/about\// })).toBeInViewport();
  const outside = page.locator('[data-safety-mount]');
  await expect(outside.locator('[data-requested-path]')).toBeHidden();
  const settingsBtn = page.locator('[data-settings-toggle]');
  await settingsBtn.focus();
  await page.keyboard.press('Enter');
  const details = page.locator('[data-mobile-settings] summary', { hasText: 'Directory and page details' });
  await details.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-requested-path]')).toHaveText('/abut');
  await expect(page.locator('[data-requested-path]')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'About', exact: true })).toBeFocused();
  await page.setViewportSize({ width: 1366, height: 768 });
  const home = page.getByRole('link', { name: 'Return home' });
  await expect(home).toHaveCount(1);
  await expect(home).toBeFocused();
});

for (const module of ['main.js','routes.js','buddy-face.js','room-lighting.js']) {
  test('static recovery survives an unavailable ' + module, async ({ page }) => {
    await page.route('**/assets/js/' + module, (route) => route.abort());
    expect((await page.goto('/a/b/c')).status()).toBe(404);
    await expect(page.locator('[data-buddy-face-slot] img')).toBeVisible();
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await expect(page.locator('[data-safety-mount]').getByRole('link', { name:'Return home' })).toBeVisible({ timeout: 2000 });
    await expect(page.locator('[data-talk-trigger]')).toBeHidden();
    await page.getByRole('link',{ name:'Contact' }).click();
    await expect(page).toHaveURL(/\/contact\/$/);
  });
}
