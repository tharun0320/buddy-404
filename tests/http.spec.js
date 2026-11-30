import { test, expect } from '@playwright/test';

const VALID_PATHS = ['/'];
const MISSING_PATHS = ['/nope', '/a/b/c', '/pricng', '/pricing/', '/about/', '/contact/', '/some/unknown/deep/path'];

test.describe('HTTP status and routing parity (GET and HEAD)', () => {
  for (const path of VALID_PATHS) {
    test(`GET ${path} returns 200 OK without redirect`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(response.headers().location).toBeUndefined();
      expect(response.headers()['content-type']).toContain('text/html');
      const body = await response.text();
      expect(body).toContain('404: NOT FOUND');
      expect(body).toContain('data-page-mode="home"');
      expect(body).toContain('<title>404: NOT FOUND — Demo</title>');
      expect(body).not.toContain('404 demo · HTTP 200');
    });

    test(`HEAD ${path} returns 200 OK without redirect`, async ({ request }) => {
      const response = await request.head(path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(response.headers().location).toBeUndefined();
      expect(response.headers()['content-type']).toContain('text/html');
    });
  }

  for (const path of MISSING_PATHS) {
    test(`GET ${path} returns genuine HTTP 404 without redirect`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
      expect(response.headers().location).toBeUndefined();
      expect(response.headers()['content-type']).toContain('text/html');
      const body = await response.text();
      expect(body).toContain('404: NOT FOUND');
      expect(body).toContain('<title>404 – Not Found</title>');
      expect(body).toContain('href="/"');
    });

    test(`HEAD ${path} returns genuine HTTP 404 without redirect`, async ({ request }) => {
      const response = await request.head(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
      expect(response.headers().location).toBeUndefined();
      expect(response.headers()['content-type']).toContain('text/html');
    });
  }

  test('Static assets load with 200 OK and accurate MIME types', async ({ request }) => {
    const assets = [
      { path: '/favicon.ico', type: 'image/' },
      { path: '/assets/images/favicon.svg', type: 'image/svg+xml' },
      { path: '/assets/css/buddy.css', type: 'text/css' },
      { path: '/assets/js/main.js', type: 'javascript' },
      { path: '/assets/js/routes.js', type: 'javascript' },
      { path: '/assets/js/i18n.js', type: 'javascript' },
    ];

    for (const asset of assets) {
      const res = await request.get(asset.path, { maxRedirects: 0 });
      expect(res.status(), `Expected 200 for ${asset.path}`).toBe(200);
      expect(res.headers()['content-type']).toContain(asset.type);
    }
  });

  test('Malformed percent-encoding and traversal attempts return 404 safely', async ({ request }) => {
    for (const badPath of ['/%E0%A4%A', '/%ZZ', '/../package.json', '/assets/../vercel.json']) {
      const res = await request.get(badPath, { maxRedirects: 0 });
      expect(res.status(), `Expected 404 for ${badPath}`).toBe(404);
    }
  });
});
