# DECISIONS.md — Architecture & Scope Decision Log

Chronological log of Stage 0 architectural and implementation decisions.

---

## ADR-001: Pure Static HTML/CSS/Vanilla ES Modules Architecture
- **Decision:** Build the entire deployable site under `site/` with plain HTML5, CSS3, SVG, and Vanilla ES Modules—zero build step, zero frameworks, zero CDN runtime dependencies.
- **Reason:** Eliminates SPA HTTP `200` routing traps, guarantees instant loading for the 15-point Accessibility & Performance rubric, and keeps every file directly inspectable by all three agents.

## ADR-002: Genuine HTTP 404 Routing on Netlify & Local Preview Parity
- **Decision:** Configure `netlify.toml` with `publish = "site"` and `[[redirects]]` mapping `from = "/*"` to `to = "/404.html"` with `status = 404` (without `force = true`), paired with `preview.py` mirroring `GET` and `HEAD` `200`/`404` responses and explicit MIME types on Windows.
- **Reason:** Satisfies mandatory haX.baby Containment Gates 01 & 02 and resolves Windows Python `mimetypes` quirks where `.js` could otherwise serve as `text/plain`.

## ADR-003: Root-Relative Asset URLs + Root Favicon
- **Decision:** All stylesheet, script, navigation, and icon links in `site/404.html` and host pages use root-relative paths (`/assets/...`, `/favicon.ico`), and include both `site/favicon.ico` and `site/assets/images/favicon.svg`.
- **Reason:** Nested missing paths (e.g. `/a/b/c`, `/some/unknown/deep/path`) fail to resolve relative `assets/...` links and browsers emit console 404 errors if `/favicon.ico` is missing.

## ADR-004: Conservative Damerau-Levenshtein Route Matcher (`routes.js`)
- **Decision:** Implement a small zero-dependency optimal string alignment (Damerau-Levenshtein) matcher against an explicit `VALID_ROUTES` allowlist (`/`, `/about/`, `/pricing/`, `/contact/`) instead of installing an npm string library.
- **Key Guardrails:**
  - Require minimum token length >= 3 for fuzzy comparisons so `/a/b/c` never false-matches.
  - Exclude `/` (`home`) from fuzzy matching (match `home`/`index` aliases exactly only) so arbitrary paths like `/some/unknown/deep/path` (where `some` is edit-distance 1 from `home`) do not generate false `Home` suggestions—Home is already permanently visible as the primary escape button.
  - Reject ambiguous ties or weak similarity (`similarity < 0.68` or `distance > 2`).
  - Strip query strings and fragments from display, handle malformed `%`-encodings gracefully without throwing, truncate overlong display strings safely, and always set `textContent` (never `innerHTML`).

## ADR-005: Project-Local Skills & Minimal Testing Dependencies
- **Decision:** Install `@playwright/test` (`1.65.1`) as the sole Stage 0 `devDependency` and install `frontend-design` + `web-design-guidelines` strictly at project scope (`.agents/skills/`, `.claude/skills/`). Defer `axe-core`, `lighthouse`, `jsfxr`, and `Audacity` to Stages 4–5; reject `98.css` and `motion`.
- **Reason:** Avoids global side effects, keeps Stage 0 lean, and preserves creative originality.

## ADR-006: Frozen Side-Quest Scope & Translation Safety
- **Decision:** Keep route finder (`routes.js`), muted-by-default sound (Stage 4), 5-command terminal (Stage 4), and EN/TA/HI essential UI (Stage 4); defer offline mode; remove guestbook/database/auth. In Stage 0, `i18n.js` establishes the minimal locale contract defaulting to `en` without publishing unreviewed Tamil/Hindi copy prematurely.
