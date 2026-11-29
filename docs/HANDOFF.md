# HANDOFF.md — Stage 0 -> Stage 1 (Claude)

**Last Completed Stage:** Stage 0 — Project Initialization, Research, Host Site & Custom 404 Routing Foundation  
**Next Responsible Agent:** **Claude** (Creative Director & Frontend Design Engineer)  
**Human Approval Required Before Starting Stage 1:** **YES**

---

## 1. Current Architecture & Verified Functionality

- **Publish Root:** `site/` (`netlify.toml` configured with `publish = "site"` and `[[redirects]]` `from = "/*"` `to = "/404.html"` `status = 404`).
- **Local Preview Server:** `preview.py` (`py -3 preview.py` on Windows; `python3 preview.py` on Unix) accurately reproduces Netlify `200`/`404` status behavior for `GET` and `HEAD`, enforces safe paths, and maps explicit MIME types (including `application/javascript` for ES modules).
- **Verified Working Routes (HTTP `200`):** `/` (`site/index.html`), `/about/` (`site/about/index.html`), `/pricing/` (`site/pricing/index.html`), `/contact/` (`site/contact/index.html`).
- **Verified Custom 404 (`site/404.html`, HTTP `404`):**
  - Displays safe requested pathname (`[data-requested-path]`, excludes query/hash, `textContent` only, handles malformed `%` sequences and long paths).
  - Suggests conservative matches (`/pricng` -> `/pricing/`, `/abut` -> `/about/`, `/contat` -> `/contact/`) and admits uncertainty on unrelated/deep paths (`/nope`, `/a/b/c`, `/some/unknown/deep/path`).
  - Works with JS disabled, reaches Home via real `<a href="/" data-home-link>`, supports keyboard `Tab`, passes `360px` mobile without overflow, and loads root-relative assets cleanly at nested paths.
- **Automated Tests:** `npm test` (`tests/http.spec.js`, `tests/routes.spec.js`) — **31 / 31 passed**.

---

## 2. Outstanding Issues & Pending Gates

1. **Hosted Netlify Deployment Pending:** `netlify.toml` is ready, but public deployment and live `curl.exe -I` verification on `https://YOUR-SITE.netlify.app/...` remain pending user deploy/authorization.
2. **Visual Identity Temporary in `404.html` / `buddy.css`:** Stage 0 uses a temporary readable dark slate layout. Final 1995 computer room environment and Buddy CRT face belong to Stage 1.
3. **Stage 4 Localization Pending:** `site/assets/js/i18n.js` exposes the English locale structure; Tamil (`ta`) and Hindi (`hi`) strings await Stage 4 implementation and human translation review.

---

## 3. Stage 1 Writable Files (For Claude)

- `site/404.html`
- `site/assets/css/buddy.css`
- `site/assets/images/*` (local original SVG/visual assets if needed)
- `site/assets/fonts/*` (only if local self-hosted fonts are added; update `CREDITS.md` with exact licenses)
- `site/assets/js/main.js` (light Stage 1 CRT expression/scene states only—do NOT implement Stage 2–4 dialogue engine, Evergreen takeover, games, audio, or `localStorage`)
- `CREDITS.md` and `docs/HANDOFF.md` / `docs/QA-REPORT.md` when updating Stage 1 records.

---

## 4. Files & Behavior That MUST Be Preserved

- **Do not break or remove** `netlify.toml`, `preview.py`, `site/index.html`, `site/about/index.html`, `site/pricing/index.html`, `site/contact/index.html`, `site/assets/css/host.css`, or `site/assets/js/routes.js`.
- **Keep all asset URLs root-relative** (`/assets/...`, `/favicon.ico`) so nested missing URLs (`/a/b/c`) never fail asset loads.
- **Keep required DOM selectors/contracts intact** (or update tests in sync only with Codex/QA verification): `[data-requested-path]`, `[data-fallback-note]`, `[data-suggestions]`, `a[data-home-link]` pointing to `href="/"`.
- **Preserve no-JS usability, fresh-tab Home escape, safe `textContent` rendering, `360px` responsiveness, `:focus-visible`, and `prefers-reduced-motion`.**
- **Strict Scope Gate:** Do not implement Stage 2+ features (Evergreen fabricated page, attack sequence, floppy game, `REASON.TXT`, Endings A–D, defrag/modem, audio, terminal, or `localStorage`) during Stage 1.
