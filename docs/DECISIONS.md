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

## ADR-007: Layered Handcrafted SVG + CSS 2.5D Room Architecture (Stage 1)
- **Decision:** Render the 1995 computer room using handcrafted layered SVG hardware + CSS lighting/materials rather than static bitmap/raster backgrounds or a WebGL/canvas engine.
- **Reason:** Keeps Buddy's curved CRT screen a genuine semantic HTML/SVG viewport (full accessibility, text selection, responsive typography down to `360px`, zero text-in-canvas issues), guarantees sharp vector detail at any DPI with minimal asset weight, and enables Stage 2–4 lighting shifts (`data-lighting`) and interactive hardware props without regenerating raster art.

## ADR-008: Self-Hosted SIL OFL 1.1 Fonts Under `/assets/fonts/` (Stage 1)
- **Decision:** Self-host Latin WOFF2 subsets of `VT323` (`17.9 KB`) and `IBM Plex Mono` (`400`: `14.6 KB`, `600`: `15.6 KB`) locally under `site/assets/fonts/` alongside their `OFL.txt` license files.
- **Reason:** Delivers authentic 1995 CRT display character paired with razor-sharp monospace legibility on `360px` mobile while obeying the zero runtime CDN rule and fast-load rubric.

## ADR-009: Keyboard-First DOM Order with CSS Grid Spatial Placement (Stage 1)
- **Decision:** Place Buddy's CRT unit (`a[data-home-link]`, suggested route, `Stay and talk to Buddy`) first in `<main>` DOM order while positioning the left/right desk hardware visually via CSS Grid `grid-template-areas`.
- **Reason:** Lets keyboard and screen-reader visitors reach `Return home` within 2 `Tab` presses before stepping into optional interactive room props.

## ADR-010: Clean Stage 1 -> Stage 2 Continuation Hook (`buddy:stay-requested`)
- **Decision:** Implement `"Stay and talk to Buddy"` as a complete 3-beat Stage 1 introductory conversation (zero development placeholders or premature Evergreen attack) that also dispatches `window` custom event `buddy:stay-requested` and exposes `window.BUDDY_STAGE1` (`setExpression`, `setLighting`, `setWhisper`).
- **Reason:** Gives Stage 1 visitors a warm, functional interaction today while giving Stage 2 (`story.js`) a clean attach point without refactoring `404.html`.

## ADR-011: Pivot to Art-First Reference-Locked 2.5D Raster Production (Stage 1A, Supersedes ADR-007)
- **Decision:** Supersede ADR-007's pure vector SVG room with a reference-locked 2.5D production architecture driven directly by `references/master-reference.png` (`1024 × 576`, `16:9`): preserve static photographic environment pixels directly in a cleaned base artwork plate, extract only genuinely interactive/occluding objects (`sticky-note`, `floppy-disk`, optional `handset`/`cord`), overlay controlled CSS lighting layers, and align live semantic HTML + Buddy pixel SVG inside the exact CRT glass aperture (`x: 376, y: 136, w: 298, h: 221`).
- **Reason:** Preserves cinematic photorealistic lighting, material grain, and Evergreen world craft faithfully without flat vector substitution or heavy 3D engines, while preserving Stage 0's vanilla static architecture and accessibility guarantees.


