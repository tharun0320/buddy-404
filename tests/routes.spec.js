import { test, expect } from '@playwright/test';
import {
  VALID_ROUTES,
  formatDisplayPath,
  suggestRoutes,
} from '../site/assets/js/routes.js';

test.describe('Route matching utility (unit)', () => {
  test('never suggests deleted corporate routes and only matches real root aliases', () => {
    expect(suggestRoutes('/pricng')).toEqual([]);
    expect(suggestRoutes('/pricing')).toEqual([]);
    expect(suggestRoutes('/abut')).toEqual([]);
    expect(suggestRoutes('/about')).toEqual([]);
    expect(suggestRoutes('/contat')).toEqual([]);
    expect(suggestRoutes('/contact')).toEqual([]);
    expect(suggestRoutes('/home')[0]?.path).toBe('/');
    expect(suggestRoutes('/index')[0]?.path).toBe('/');
  });

  test('handles uppercase and trailing slashes consistently', () => {
    expect(suggestRoutes('/PRICNG/')).toEqual([]);
    expect(suggestRoutes('/About')).toEqual([]);
    expect(suggestRoutes('/CONTACT///')).toEqual([]);
    expect(suggestRoutes('/HOME/')[0]?.path).toBe('/');
    expect(suggestRoutes('/Start///')[0]?.path).toBe('/');
  });

  test('returns no misleading suggestions for unrelated or deep unknown paths', () => {
    for (const unknown of [
      '/nope',
      '/a/b/c',
      '/some/unknown/deep/path',
      '/x',
      '/random-galactic-nebula',
    ]) {
      expect(suggestRoutes(unknown), `Should not suggest for ${unknown}`).toEqual([]);
    }
  });

  test('only ever returns paths from the explicit VALID_ROUTES allowlist', () => {
    const allowed = new Set(VALID_ROUTES.map((r) => r.path));
    for (const input of ['/pricng', '/abut', '/contat', '/pricing.html', '/company/abut']) {
      for (const suggestion of suggestRoutes(input)) {
        expect(allowed.has(suggestion.path)).toBe(true);
      }
    }
  });

  test('handles ambiguous or overly short tokens conservatively', () => {
    expect(suggestRoutes('/ab')).toEqual([]);
    expect(suggestRoutes('/pr')).toEqual([]);
    expect(suggestRoutes('/co')).toEqual([]);
    expect(suggestRoutes('/home/nope')).toEqual([]);
  });

  test('formatDisplayPath excludes query/hash, handles malformed encoding and long paths', () => {
    expect(formatDisplayPath('/pricng?evil=1#frag')).toBe('/pricng');
    expect(formatDisplayPath('/%E0%A4%A')).toBe('/%E0%A4%A');
    expect(formatDisplayPath('/%3Cscript%3Ealert(1)%3C/script%3E')).toBe(
      '/<script>alert(1)</script>'
    );

    const veryLong = '/' + 'a'.repeat(300);
    const formatted = formatDisplayPath(veryLong);
    expect(formatted.length).toBeLessThanOrEqual(120);
    expect(formatted.endsWith('…')).toBe(true);
  });
});

test.describe('Browser 404 experience and Buddy root home checks', () => {
  test('Buddy root homepage (/) renders cleanly at 200 OK without console, JS, asset, or 360px overflow errors', async ({
    page,
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
    });

    await page.setViewportSize({ width: 360, height: 740 });
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
    await expect(page.locator('[data-crt-error]')).toHaveText("The page you're looking for isn't here.");
    await expect(page.locator('[data-talk-trigger]')).toHaveText('Stay with Buddy');
    await expect(page.locator('a[data-home-link]')).toBeVisible();
    await expect(page.locator('a[href="/pricing/"], a[href="/about/"], a[href="/contact/"]')).toHaveCount(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow, 'Unexpected 360px overflow on /').toBe(false);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('custom 404 loads assets cleanly at nested path /a/b/c and keeps 404 document status', async ({
    page,
  }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const failedAssetResponses = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      const reqType = res.request().resourceType();
      if (reqType !== 'document' && res.status() >= 400) {
        failedAssetResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    const response = await page.goto('/a/b/c');
    expect(response?.status()).toBe(404);
    await expect(page.locator('[data-requested-path]')).toHaveText('/a/b/c');
    await expect(page.locator('[data-fallback-note]')).toContainText(/not here/i);
    await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
    await expect(page.locator('a[data-home-link]')).toHaveAttribute('href', '/');

    expect(failedAssetResponses).toEqual([]);
    expect(pageErrors).toEqual([]);
    const unexpectedConsoleErrors = consoleErrors.filter((e) => !e.includes('404'));
    expect(unexpectedConsoleErrors).toEqual([]);
  });

  test('404 never suggests deleted routes and safely displays untrusted paths', async ({
    page,
  }) => {
    for (const item of [
      { input: '/pricng?track=ignored#hash', shown: '/pricng' },
      { input: '/abut', shown: '/abut' },
      { input: '/contat', shown: '/contat' },
    ]) {
      const res = await page.goto(item.input);
      expect(res?.status()).toBe(404);
      await expect(page.locator('[data-requested-path]')).toHaveText(item.shown);
      await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
      await expect(page.locator('a[data-home-link]')).toHaveAttribute('href', '/');
    }

    await page.goto('/%3Cimg%20src=x%20onerror=alert(1)%3E');
    await expect(page.locator('[data-requested-path]')).toHaveText(
      '/<img src=x onerror=alert(1)>'
    );
    await expect(page.locator('[data-requested-path] img')).toHaveCount(0);
  });

  test('404 fallback holds for /some/unknown/deep/path without broken assets', async ({
    page,
  }) => {
    const failedAssetResponses = [];
    page.on('response', (res) => {
      if (res.request().resourceType() !== 'document' && res.status() >= 400) {
        failedAssetResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    const response = await page.goto('/some/unknown/deep/path');
    expect(response?.status()).toBe(404);
    await expect(page.locator('[data-requested-path]')).toHaveText('/some/unknown/deep/path');
    await expect(page.locator('[data-suggestions] a')).toHaveCount(0);
    await expect(page.locator('[data-fallback-note]')).toContainText(/not here/i);
    expect(failedAssetResponses).toEqual([]);
  });

  test('handles malformed URL encoding and overlong path without overflowing 360px mobile viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/%E0%A4%A/' + 'longsegment-'.repeat(20));

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.locator('a[data-home-link]')).toBeVisible();
  });

  test('keyboard Tab navigation reaches Home link cleanly', async ({ page }) => {
    await page.goto('/nope');
    let focusedHome = false;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      focusedHome = await page.evaluate(() =>
        Boolean(document.activeElement?.matches('a[data-home-link]'))
      );
      if (focusedHome) break;
    }
    expect(focusedHome).toBe(true);
  });
});

test.describe('JavaScript disabled resilience', () => {
  test.use({ javaScriptEnabled: false });

  test('404 page still explains error and lets visitor navigate Home with JS disabled', async ({
    page,
  }) => {
    const response = await page.goto('/nope');
    expect(response?.status()).toBe(404);
    const homeLink = page.locator('a[data-home-link]');
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await expect(page).toHaveURL('http://127.0.0.1:4040/');
    await expect(page.locator('h1')).toHaveText('404: NOT FOUND');
    await expect(page).toHaveTitle('404: NOT FOUND — Demo');
    await expect(homeLink).toBeVisible();
  });
});
