# QA-REPORT.md — Stage 0 Verification Evidence

**Stage:** Stage 0 — Project Initialization & Technical Foundation  
**Verification Date:** 29 November 2026  
**Environment:** Windows, Node `v24.22.0`, npm `11.19.1`, Python `3.15.0` (`py -3`), Microsoft Edge (`channel: 'msedge'`), `@playwright/test` `1.65.1`.

---

## 1. Automated Test Suite (`npm test` -> `playwright test`)

- **Command:** `npm test`
- **Result:** **31 / 31 passed** (`5.4s`, 0 skipped, 0 relaxed assertions)
- **Suites Covered:**
  - `tests/http.spec.js` (20 tests):
    - `GET` and `HEAD` for `/`, `/about/`, `/pricing/`, `/contact/` -> HTTP `200 OK`, no redirects, valid `text/html; charset=utf-8`.
    - `GET` and `HEAD` for `/nope`, `/a/b/c`, `/pricng`, `/some/unknown/deep/path` -> genuine HTTP `404 Not Found`, no `Location` header redirect, valid HTML body with `404: DON'T SAVE ME` and `href="/"` on `GET`.
    - Static assets (`/favicon.ico`, `/assets/images/favicon.svg`, `/assets/css/host.css`, `/assets/css/buddy.css`, `/assets/js/main.js`, `/assets/js/routes.js`, `/assets/js/i18n.js`) -> HTTP `200 OK` with accurate MIME types (`application/javascript`, `text/css`, `image/svg+xml`, `image/x-icon`).
    - Malformed percent-encoding and traversal paths (`/%E0%A4%A`, `/%ZZ`, `/../package.json`, `/assets/../netlify.toml`) -> safe HTTP `404` without server errors.
  - `tests/routes.spec.js` (11 tests):
    - Typo matching: `/pricng` -> `/pricing/`, `/abut` -> `/about/`, `/contat` -> `/contact/`.
    - Case/trailing-slash normalization: `/PRICNG/`, `/About`, `/CONTACT///`, `/home`.
    - Unknown/deep/short path fallback: `/nope`, `/a/b/c`, `/some/unknown/deep/path`, `/x`, `/random-galactic-nebula`, `/ab`, `/pr`, `/co`, `/home/nope` -> `[]` (no misleading guesses).
    - Strict allowlist enforcement: all suggested `href` values come solely from `VALID_ROUTES`.
    - `formatDisplayPath`: excludes `?query` and `#hash`, handles malformed `%E0%A4%A`, strips control chars, truncates paths >120 chars cleanly.
    - Live Edge browser checks:
      - All 4 host pages (`/`, `/about/`, `/pricing/`, `/contact/`) at `360x740`: HTTP `200`, `h1` visible, 4 nav links, zero `console.error`, zero `pageerror`, zero failed asset requests, zero horizontal overflow.
      - Custom 404 at `/a/b/c` and `/some/unknown/deep/path`: HTTP `404`, zero failed assets, zero JS `pageerror`, honest fallback text.
      - Safe untrusted text rendering (`/<img src=x onerror=alert(1)>` renders as text only, 0 injected `<img>` nodes).
      - `360x740` mobile check with malformed encoding + 240-char segment: zero horizontal overflow (`scrollWidth <= innerWidth`).
      - Keyboard `Tab` navigation reaches `a[data-home-link]`.
      - JavaScript disabled (`javaScriptEnabled: false`): `/nope` returns HTTP `404`, Home link is visible and navigates cleanly to `/`.

---

## 2. Direct `curl.exe -sI` HEAD Verification (`preview.py` on port `4041`)

Observed `curl.exe -sI` results:
- `HEAD /` -> `HTTP/1.0 200 OK`
- `HEAD /about/` -> `HTTP/1.0 200 OK`
- `HEAD /pricing/` -> `HTTP/1.0 200 OK`
- `HEAD /contact/` -> `HTTP/1.0 200 OK`
- `HEAD /nope` -> `HTTP/1.0 404 Not Found` (`Content-Length: 3180`, no `Location`)
- `HEAD /a/b/c` -> `HTTP/1.0 404 Not Found` (`Content-Length: 3180`, no `Location`)
- `HEAD /pricng` -> `HTTP/1.0 404 Not Found` (`Content-Length: 3180`, no `Location`)
- `HEAD /some/unknown/deep/path` -> `HTTP/1.0 404 Not Found` (`Content-Length: 3180`, no `Location`)

---

## 3. Visual Inspection Notes

Inspected headless Edge screenshots (`1440x900` desktop and `360x740` mobile):
- Initial `pricing-mobile.png` showed horizontal clipping inside `.table-wrap` on `360px` screens. Replaced mobile table layout with responsive stacked plan blocks (`data-label` labels under `@media (max-width: 640px)`), re-captured `pricing-mobile.png` and `pricing-desktop.png`, and re-verified `31/31` Playwright tests pass.

---

## 4. Untested / Pending Outside Stage 0 Scope

- **Public Netlify Live URL & Hosted `curl -I` Gate:** Not yet deployed because Netlify CLI (`netlify`) is not installed, no authenticated Netlify plugin account is connected, and remote deployment requires user authorization. Marked **PENDING DEPLOYMENT**.
- **Full `axe-core` & `Lighthouse` Audits:** Scheduled for Stage 5 (`docs/STAGES.md`).
- **Tamil (`ta`) & Hindi (`hi`) Translations:** Essential UI localization scheduled for Stage 4 (must be human-reviewed before claiming quality).
- **`prefers-reduced-motion` Visual Transitions & Audio/Story Interactions:** Scheduled for Stages 1–4.
