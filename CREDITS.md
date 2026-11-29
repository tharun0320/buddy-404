# Credits & AI Assistance Disclosure

This project follows the **haX.baby 404 Hackathon** mandatory disclosure policy: every AI tool, open-source library, skill, and third-party asset used during the sprint is recorded accurately below. Nothing is claimed prior to actual integration.

---

## 1. AI Tools Used

### Stage 0 — Project Initialization & Technical Foundation
- **Antigravity (Google Deepmind agentic coding assistant):**
  - Researched official hackathon rules (`hax.baby/hack404`, `hax.baby/hack404/problem`) and open-source tools/skills.
  - Authored shared project documentation (`AGENTS.md`, `CLAUDE.md`, `README.md`, `CREDITS.md`, `docs/*`).
  - Implemented the Evergreen host site pages (`/`, `/about/`, `/pricing/`, `/contact/`), Stage 0 functional `site/404.html`, conservative Damerau-Levenshtein route matcher (`site/assets/js/routes.js`), minimal i18n scaffolding (`site/assets/js/i18n.js`), local Python preview server (`preview.py`), `netlify.toml`, and Playwright test suite (`tests/http.spec.js`, `tests/routes.spec.js`).
  - Executed local verification, HTTP `GET`/`HEAD` status checks, and browser checks.
### Stage 1 — Original Art Direction, 1995 Environment & Buddy's Opening Screen
- **Antigravity (Google Deepmind agentic coding assistant):**
  - Conducted focused design research (`docs/DESIGN-RESEARCH.md`).
  - Authored original handcrafted SVG hardware (`site/assets/images/keyboard.svg`, `mouse.svg`, `floppies.svg`, inline rainy window, articulated desk lamp, `04:04` desk clock, external 28.8k modem + RJ-11 telephone cord, and Buddy's 8-expression crisp-edge phosphor pixel face).
  - Implemented the cinematic 2.5D 1995 computer room layout, parameterized lighting tokens, responsive reframing (`1920x1080` down to `360px`), `site/assets/js/buddy.js` expression/interaction controller, and Stage 1 Playwright integration tests (`tests/stage1.spec.js`).
  - Captured and visually critiqued screenshots across all 5 required viewports and fixed spatial grounding and `1280x720` viewport fit issues.
### Stage 1A — Master Visual Reference Lock & Asset Production Blueprint
- **Antigravity (Google Deepmind agentic coding assistant):**
  - Locked the user-supplied master reference at `references/master-reference.png` (lossless 1:1 PNG decode) and `references/master-reference-source.jpg` (byte-identical original JPEG) with verified SHA-256 checksums.
  - Sampled actual RGB palette values and measured pixel bounding boxes for all 35 visible objects using Windows PowerShell `.NET System.Drawing` and Python 3.
  - Generated the production guide `references/analysis/master-annotated.png`, machine-readable `references/asset-manifest.json`, and Stage 1A blueprint documentation (`docs/VISUAL-LOCK.md`, `docs/ASSET-INVENTORY.md`, `docs/ASSET-PRODUCTION.md`, `docs/VISUAL-ACCEPTANCE.md`).
  - Zero production artwork extraction, raster editing, or site rendering changes were claimed or performed during Stage 1A.
- **Claude / Codex:** Planned per [`AGENTS.md`](AGENTS.md) for subsequent stages (not yet invoked directly).

---

## 2. Open-Source Libraries & Tools

### Development & Testing Dependencies (Stage 0)
- **`@playwright/test` (`1.65.1`)** — End-to-end HTTP `GET`/`HEAD` verification and headless Chromium/Edge browser testing (`Apache-2.0`, [microsoft/playwright](https://github.com/microsoft/playwright)).
- **`skills` CLI (`1.9.1` via `npx`)** — Used at setup time to install project-local agent skills (`MIT`, [vercel-labs/skills](https://github.com/vercel-labs/skills)).

### Runtime Libraries (Stage 0)
- **None.** All Stage 0 runtime HTML, CSS, SVG, and Vanilla ES Module JavaScript code was written from scratch with zero third-party runtime dependencies.

---

## 3. Agent Skills Installed Locally (Development Guidance Only)

Installed inside `.agents/skills/` and `.claude/skills/` (never shipped to `site/`):
- **`frontend-design`** (`anthropics/skills`, `Apache-2.0`) — Design direction and anti-template craft guidance.
- **`web-design-guidelines`** (`vercel-labs/agent-skills`, `MIT`) — Accessibility, focus, keyboard, and responsive UI checklist.
- **`superpowers`** (`obra/superpowers` `v7.0.2-agy.a9b6a98c`, `MIT`, host-installed Antigravity plugin) — `verification-before-completion`, `test-driven-development`, `writing-plans`, and `systematic-debugging` workflows.
- **`chrome-devtools-plugin`** (`ChromeDevTools/chrome-devtools-mcp` `v1.10.1`, `Apache-2.0`, host-installed Antigravity plugin) — Browser inspection reference.

---

## 4. Fonts, Audio, and Visual Assets

### Stage 0
- **`site/favicon.ico` and `site/assets/images/favicon.svg`:** Original minimal project icon authored specifically for Evergreen / Buddy 404 (prevents browser `/favicon.ico` 404 console errors).
- **Typography:** System font stacks only in Stage 0 (no third-party font files bundled yet).
- **Audio:** None in Stage 0 (deferred to Stage 4).

### Stage 1
- **Original SVG Hardware & Character Art:** `site/assets/images/keyboard.svg`, `site/assets/images/mouse.svg`, `site/assets/images/floppies.svg`, plus inline SVG room props (rainy window, articulated desk lamp, `04:04` desk clock, external dial-up modem with RJ-11 cord, and Buddy's 8-expression pixel face) authored specifically for this project (no third-party artwork or stock imagery used; no raster image generation used).
- **Self-Hosted Fonts (Zero CDN):**
  - **`VT323`** (`site/assets/fonts/vt323-latin-400.woff2`) by Peter Hull — **SIL Open Font License 1.1** ([`site/assets/fonts/VT323-OFL.txt`](site/assets/fonts/VT323-OFL.txt), source: [google/fonts/ofl/vt323](https://github.com/google/fonts/tree/main/ofl/vt323)).
  - **`IBM Plex Mono`** (`site/assets/fonts/ibm-plex-mono-latin-400.woff2`, `ibm-plex-mono-latin-600.woff2`) by IBM Corp. (Mike Abbink & Bold Monday) — **SIL Open Font License 1.1** ([`site/assets/fonts/IBM-PLEX-OFL.txt`](site/assets/fonts/IBM-PLEX-OFL.txt), source: [IBM/plex](https://github.com/IBM/plex)).
### Stage 1A (Locked Master Visual Reference — Planning Asset Only)
- **`references/master-reference.png` & `references/master-reference-source.jpg`:** User-supplied approved master concept artwork (`1024 × 576`, `16:9`, original JPEG `SHA-256: C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5`, lossless PNG `SHA-256: CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`). **AI Disclosure:** Supplied by the project owner as AI-generated concept art; exact external generator tool/model should be noted here by the project owner prior to final haX.baby submission.
- **`references/analysis/master-annotated.png`:** Derived technical production overlay generated locally via Windows `.NET System.Drawing` (planning guide only; not shipped to `site/`).
- **Audio:** None in Stage 1A (deferred to Stage 4).
