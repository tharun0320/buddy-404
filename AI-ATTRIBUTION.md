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
### Stage 1B — Exact Master Artwork Preservation & Clean CRT Glass
- **Antigravity (Google Deepmind agentic coding assistant):**
  - Built a local precision CRT-cleaning and pixel-audit pipeline using Python 3 (`py -3`, standard library only: 2D Laplace harmonic relaxation + real untouched CRT scanline/grid/grain synthesis) and Windows `.NET System.Drawing`.
  - Produced `references/analysis/room-base-clean.png` (`1024 × 576`, lossless PNG archive) and verified bit-exact lossless WebP production asset `site/assets/artwork/room-base.webp` (`VP8X` + `ICCP` + `VP8L`, `619,602` bytes, `0` decoded pixel delta vs PNG) via Chromium Edge headless Canvas (`toDataURL('image/webp', 1.0)` through existing `@playwright/test`).
  - Generated Stage 1B visual verification plates (`crt-edit-mask.png`, `crt-before-after.png`, `room-before-after.png`, `room-difference.png`, `crt-sticky-zoom.png`), performed programmatic zero-diff outside-mask audits and multi-zoom visual inspections (`100%`, `200%`, `400%`, `3×`-gain, `1920 × 1080`, `1440 × 810`), and updated project documentation.
### Stage 1C — Physical CRT Display, Glass Curvature & Occlusion Layers
- **Antigravity (Google Deepmind agentic coding assistant):**
  - Performed high-zoom (`3×`/`6×`/`8×`) contour measurements of the curved CRT glass aperture, sticky-note overlap edge, power LED spill bay, and three physical monitor pushbuttons using Windows `.NET System.Drawing`.
  - Authored reusable production CRT display stylesheet [`site/assets/css/crt.css`](site/assets/css/crt.css) (shared `16:9` stage transform, exact curved SVG `objectBoundingBox` clip path, active-only subtle glass vignette/scanlines, 5-state masked power LED, and accessible center physical pushbutton).
  - Created isolated development-only CRT verification harness [`tests/fixtures/stage1c-crt-harness.html`](tests/fixtures/stage1c-crt-harness.html) outside `site/`, executed Playwright headless Edge multi-resolution scaling checks (`1024×576`, `1280×720`, `1440×810`, `1440×900`, `1920×1080`), keyboard focus & reduced-motion checks, and `1024×576` empty-screen pixel-preservation audit (`0` changed pixels), and produced the 8 visual verification plates in `references/analysis/stage1c/`.
- **ChatGPT (OpenAI):**
  - Assisted with concept development, production planning, and prompt preparation across stages, in addition to generating the original approved master concept artwork (`references/master-reference-source.jpg` / `references/master-reference.png`; exact underlying image-generation model version not claimed).
### Stage 1D — Coffee Cup & Evergreen Branding Verification
- **Claude (Anthropic, via Claude Code):** Verified artwork checksums, ran the decoded RGB comparison of the mug and Evergreen branding regions in headless Edge, produced `references/analysis/stage1d/` evidence, and updated documentation. No artwork was generated or modified.
### Stage 1E — Flip Clock & Base Unit Verification
- **Claude (Anthropic, via Claude Code):** Verified artwork checksums, ran the decoded RGB comparison of the flip clock and base unit in headless Edge, produced `references/analysis/stage1e/` evidence, and updated documentation. No artwork was generated or modified.
### Stage 1F — Keyboard Hotspot
- **Claude (Anthropic, via Claude Code):** Traced the keyboard hit polygon from the master, wrote `site/assets/css/hotspots.css`, `site/assets/js/room-hotspots.js`, the Stage 1F dev harness and tests, captured verification evidence, and updated documentation. No artwork was generated or modified.
### Stage 1G — Telephone Hotspot
- **Claude (Anthropic, via Claude Code):** Traced the telephone hit polygon from the master, extended the shared hotspot CSS and dev harness, wrote `tests/stage1g.spec.js` and the Stage 4 connection-inspection specification, captured verification evidence with Playwright + Microsoft Edge, and updated documentation. No artwork was generated or modified.
### Stage 1H — Floppy Extraction, Desk Patch & Interaction
- **Claude (Anthropic, via Claude Code):** Traced the floppy silhouette from the master, extracted `floppy-disk.webp` and reconstructed `desk-patch-floppy.webp` with scripted canvas processing in headless Microsoft Edge (Laplace fill + real woodgrain from the same image; no generative tools), wrote `floppy.js`, the floppy CSS, harness additions and tests, captured verification evidence, and updated documentation. All floppy pixels and the handwritten label are original master pixels; the hidden desk under the disk is a documented approximation.
### Stage 1I — Lighting System
- **Claude (Anthropic, via Claude Code):** Wrote `lighting.css` (five CSS colour-grade presets), `room-lighting.js`, the lamp hotspot, harness controls and `tests/stage1i.spec.js`; traced the lamp polygon from the master; captured and measured the verification evidence with Playwright + Microsoft Edge. No raster artwork was created or modified.
### Stage 1J — Static Environment Audit
- **Claude (Anthropic, via Claude Code):** Ran the decoded RGB audit of all remaining static regions (Playwright + Microsoft Edge), produced the comparison plate and audit JSON, drafted the room description, and updated documentation. No artwork was created or modified.
### Stage 1K — Buddy's Live Character
- **Claude (Anthropic, via Claude Code):** Traced Buddy's face from the master into `buddy-face.js` (eight expressions), rewrote `buddy.js` (`initBuddy`, wake-race fix, legacy adapter), wrote `buddy-dialogue.js`, `buddy-display.css`, the harness controls and `tests/stage1k.spec.js`, and captured the verification evidence. Buddy's design is the project's original character from the approved master; no third-party character or generated artwork was used.
### Stage 1L — Production Assembly
- **Claude (Anthropic, via Claude Code):** Assembled `site/404.html`, rewrote `buddy.css` and `main.js`, generated the static fallback face `site/assets/character/buddy-face.svg` from the traced geometry, added `eventRoot` options and the hidden-hotspot guard, wrote `tests/stage1l.spec.js`, updated legacy test selectors, and captured production evidence. No artwork was created or modified.
### Stage 1M — Mobile Camera
- **Claude (Anthropic, via Claude Code):** Built the mobile camera (CSS-only crop of the existing room for every layer), the mobile readout and room controls, the multi-button lamp sync, the desktop readout readability tweak, the dialogue hardware-wording correction, `tests/stage1m.spec.js`, and the production evidence. No artwork was created or modified.

### Stage 1N — Independent acceptance audit

- **Codex (OpenAI)** audited the production 404 page, verified the six existing artwork files, checked HTTP recovery, inspected desktop and mobile captures, and repaired four issues in recovery, standby, the live region and reduced-motion wake handling. Codex authored five regressions and the Stage 1N evidence and documentation. All artwork used by the audit came from the project.
- **Audit tools and skills.** PowerShell and .NET System.Drawing for file checks and screenshot review, Node.js and Python preview for direct HTTP verification, and Playwright with Microsoft Edge and Chrome DevTools Protocol for browser and accessibility inspection. Codex used the project-local `frontend-design` and `web-design-guidelines` skills and Superpowers `using-superpowers`, `brainstorming`, `systematic-debugging`, `test-driven-development` and `verification-before-completion`. These tools and skills were used during development and QA.

### Stage 1O — Unified in-monitor terminal

- **Codex (OpenAI)** implemented the unified native CRT interface and its adaptive and standby placements, preserved the approved dialogue, added production coverage, and verified the six existing artworks and local HTTP behavior. No artwork was generated or edited.
- **Development tools.** Playwright and Microsoft Edge (including the Chrome DevTools Protocol) for browser, screenshot and accessibility inspection, PowerShell and .NET System.Drawing for file checks and the screenshot comparison, and Node.js and Python for HTTP and preview checks. Codex used the project-local `frontend-design` and `web-design-guidelines` skills and Superpowers `using-superpowers`, `brainstorming`, `writing-plans`, `systematic-debugging`, `test-driven-development` and `verification-before-completion` guidance.

### Stage 1O.1 — Character-first CRT

- **Codex (OpenAI)** refined the existing phosphor hierarchy, enlarged the established SVG at its original aspect ratio, added recovery disclosure, and updated the regression coverage and QA evidence. It used the project-local `frontend-design` and `web-design-guidelines` skills and Superpowers planning, debugging, test-driven development and verification guidance.
- **Verification tools.** Playwright, Microsoft Edge and Chrome DevTools Protocol for production browser and accessibility checks. Node.js and PowerShell for local HTTP and SHA-256 checks, and .NET System.Drawing for the screenshot comparison. The six locked files came from the existing project.

### Stage 2 — Buddy's story and Evergreen's takeover

- **Claude (Anthropic, Claude Opus 5.5 via Claude Code)** wrote `site/assets/js/story.js` (state machine, timeline, Stage 2 dialogue and Evergreen copy), `site/assets/css/story.css`, the `main.js`/`404.html` integration, `tests/stage2.spec.js`, the capture script and the Stage 2 documentation. The three approved introduction lines and the two frozen confession lines are reused verbatim; every other Stage 2 line is new writing by Claude. No artwork, font, audio or third-party asset was added: the Evergreen screens use the visitor's system sans-serif and monospace fonts.
- **Tools.** Playwright with Microsoft Edge (fake clock, screenshots, keyboard checks), Node.js and curl for HTTP and SHA-256 checks, and the Claude desktop browser pane for live inspection. Superpowers `using-superpowers` and `verification-before-completion` guidance; the `frontend-design` and `web-design-guidelines` rules as written in `docs/DESIGN.md` and `AGENTS.md`.

### Stage 3 — Floppy backup, REASON.TXT and the four endings

- **Claude (Anthropic, Claude Opus 5.5 via Claude Code)** wrote `site/assets/js/backup.js` (capacity, ending resolution, outcome record), `site/assets/js/rescue-cards.js` (backup utility, memory previews, copy log, `REASON.TXT`, ending and returning screens), the Stage 3 extension of `story.js`, `main.js` storage and `?fresh` wiring, the Stage 3 CSS, `tests/stage3.spec.js`, `tests/stage3-logic.spec.js`, the capture script and documentation. The file names, sizes, capacity, the `CONTINUE? [Y/N]` prompt wording and the ending matrix come from the frozen docs; the memory previews, rescue lines and ending lines are new writing by Claude. No artwork, font, audio or third-party asset was added; the existing extracted floppy and desk patch are reused unchanged.
- **Tools.** Playwright with Microsoft Edge (fake clock, screenshots, keyboard checks), Node.js and curl for HTTP and SHA-256 checks, and the Claude desktop browser pane for live inspection. Superpowers `verification-before-completion` guidance.

### Stage 4 — Sound, terminal, translations and the line inspection

- **Claude (Anthropic, Claude Opus 5.5 via Claude Code)** wrote `site/assets/js/audio.js` (all twelve cues and the fan hum are synthesized at runtime with the browser's Web Audio API; no audio files, samples, recordings or third-party sounds), `site/assets/js/side-quests.js` (terminal and Evergreen line inspection), the Stage 4 `i18n.js` strings, the `main.js` / `story.js` / `backup.js` changes, the Stage 4 CSS, `tests/stage4.spec.js`, the capture script and documentation.
- **Translations.** The Tamil and Hindi recovery strings are AI-drafted by Claude, starting from the owner's suggested wording. "Buddy" is kept in Latin script in Tamil because the suggested "படி" also reads as a common Tamil word. **No native-speaker review has taken place.**
- **Fonts.** No new font files. Tamil and Devanagari use system fonts named in CSS (for example Nirmala UI, Latha, Mangal, Noto Sans Tamil / Devanagari) when the visitor's device has them.
- **Not used.** jsfxr, Audacity and any external sound, text-to-speech or translation service were not used.
- **Stage prompts.** The stage briefs were supplied by the project owner; how they were drafted is for the owner to record.

### Stage 4.1 — The Director’s Cut

- **ChatGPT (OpenAI)** assisted the owner with concept development, screenplay writing, interaction design and prompt preparation for this project. **ChatGPT Image Generation** produced the approved master artwork during concept development, as recorded under Stage 1A–1B.
- **Codex (OpenAI)** implemented the supplied screenplay and integrated the telephone, memory repair, floppy and ending states in the existing application. Codex updated the tests and production storyboard. The locked artwork was reused.
- **Tools and skills.** Playwright and Microsoft Edge for automated gameplay, responsive inspection and the production captures. PowerShell and .NET System.Drawing for contact sheets and hashes. Node.js and Python for local tooling and HTTP preview. Codex used the project’s frontend-design and web-design-guidelines guidance and Superpowers using-superpowers, brainstorming, writing-plans, systematic-debugging, test-driven-development and verification-before-completion.

### Stage 5 — Independent release audit

- **Codex (OpenAI)** audited the local release candidate and implemented only the terminal focus and audio replay repairs, regression coverage, and release evidence. The screenplay and locked art carry their existing provenance.
- **Audit tools.** Playwright 1.65.1 with Microsoft Edge, Chromium, Firefox and WebKit for production journeys, viewport checks and screenshots. Chromium’s tab zoom API verified real 200% zoom. Chrome DevTools Protocol provided performance and font observations. axe-core 4.14.1 (MPL-2.0) ran from a temporary audit directory outside the application. PowerShell and .NET System.Drawing sampled rendered contrast, while Node.js and Python ran local browser orchestration, HTTP and hash checks.
- **Guidance.** The project’s web-design-guidelines and Superpowers verification-before-completion, systematic-debugging and test-driven-development skills informed the audit.

### Stage 5.1 — Final Title Refinement

- **Antigravity (Google Deepmind agentic coding assistant):**
  - Updated the CRT opening heading in `site/404.html` to `404: NOT FOUND`, the HTML document title to `404 – Not Found`, and public-facing project title references in `README.md`, `package.json`, host pages, and current project documentation while preserving Screen 10 dialogue, historical development records, and all six locked artwork files.
  - Updated affected Playwright assertions and added `document.title` checks across opening, dialogue, games, and endings; ran `npm test -- --workers=2` (213 passed), verified direct HTTP `404`/`200` responses and artwork SHA-256 checksums, and captured desktop and mobile opening verification screenshots (`references/analysis/stage5-1/`).

### Stage 5.2 — Multilingual Visual Parity & Complete Localization

- **Antigravity (Google Deepmind agentic coding assistant):**
  - Fixed the desktop CRT visual parity regression in `site/assets/js/main.js` (removed the `locale === 'en'` glass exclusion and locked `30 px` desktop dock height across locales) so English, Tamil, and Hindi share identical photographic room, camera, CRT, face, lighting, and hotspot geometry while keeping Readable view independent.
  - Authored complete AI-assisted Tamil (`ta`) and Hindi (`hi`) translations in `site/assets/js/i18n.js` covering all screenplay dialogue, Evergreen screens, games, file previews, `REASON.TXT`, endings, terminal, and accessible labels (preserving Buddy, Evergreen, filenames, URLs, terminal commands, and `404: NOT FOUND`). **Native-speaker review has not yet taken place.**
  - Updated `buddy-dialogue.js` for grapheme-cluster-safe typing (`Intl.Segmenter`), wired in-place live language switching across `story.js`, `rescue-cards.js`, `side-quests.js`, `buddy.js`, `main.js`, `404.html`, and CSS (`buddy-display.css`, `story.css`, `buddy.css`), added `tests/stage5-2-i18n.spec.js`, ran 27 rendered `axe-core` 4.14.1 scans (0 violations), and captured 11 side-by-side EN/TA/HI comparison plates (`references/analysis/stage5-language-parity/`).

### Stage 5.3 — Cinematic Sound Design & Real Hardware Audio

- **Antigravity (Google Deepmind agentic coding assistant):**
  - Researched and verified **CC0 1.0** third-party hardware audio recordings on OpenGameArt.org (without bypassing Freesound login restrictions), processed and encoded `18` mono MP3 samples (`78,994 B` / `77.1 KiB` total) using headless Microsoft Edge `OfflineAudioContext` and `lamejs` (outside project dependencies), and stored them in `site/assets/audio/`.
  - Upgraded `site/assets/js/audio.js` into a hybrid single-`AudioContext` controller combining self-hosted recorded CC0 samples with existing original Web Audio synthesis, lazy on-demand decoding (`0` bytes before opt-in), grapheme-paced natural typing (`buddy-dialogue.js`), terminal input handling (`side-quests.js`), gameplay/Evergreen/silence cues (`story.js`, `main.js`), `docs/SOUND-DESIGN.md`, and `tests/stage5-3-audio.spec.js`.

### Stage 5.4 — Mobile Interface Polish

- **Antigravity (Google Deepmind agentic coding assistant):**
  - Redesigned the mobile control area into a compact single-row monochrome retro hardware toolbar (`Lamp`, `Monitor`, `Terminal`, `Settings`) with original inline 16×16 SVG icons and a collapsible in-flow Settings panel (`Buddy Sound Card`, `Language`, `Readable view`, `Directory and page details`) while keeping the desktop layout unchanged.
  - Added localized toolbar/Settings keys in `site/assets/js/i18n.js`, added `tests/stage5-4-mobile.spec.js`, updated mobile disclosure test steps, ran 9 rendered mobile `axe-core` scans (0 violations), and captured before/after mobile evidence (`references/analysis/stage5-4-mobile/`).

### Pre-Release Cleanup & Vercel Migration

- **Antigravity (Google Deepmind agentic coding assistant):**
  - Created an external local backup before cleanup, archived development-tool configurations (`.agents/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `skills-lock.json`) and intermediate sprint working logs/plates outside the public working tree while preserving accurate AI/asset disclosures and all six locked artwork files.
  - Migrated static deployment configuration from `netlify.toml` to `vercel.json` (`outputDirectory: "site"`, security headers, native static `404.html` without SPA `200` rewrites), updated `README.md`, `docs/ARCHITECTURE.md`, `docs/STAGE5-FINAL-AUDIT.md`, `preview.py`, and `tests/http.spec.js`, and ran repository safety, `npm ci`, Playwright, HTTP, checksum, and link checks.

### Final Simplification — Buddy-Only Website

- **Antigravity (Google Deepmind agentic coding assistant):**
  - Removed the separate Evergreen corporate pages (`site/about/`, `site/pricing/`, `site/contact/`, `site/assets/css/host.css`) and replaced `site/index.html` with Buddy's connected root state (`data-page-mode="home"`, `CONNECTION: OK`, `HTTP 200`) reusing the existing room artwork, CRT, Buddy face, sound, localization, and mobile toolbar.
  - Updated `routes.js` (`VALID_ROUTES` narrowed to `['/']`), `story.js` (preserving Evergreen's fictional pricing joke on pricing-like missing paths without linking deleted routes), `i18n.js` (EN/TA/HI), `side-quests.js`, `main.js`, `buddy.css`, tests (`tests/buddy-home.spec.js` + updated route expectations, 250 passed), and docs (`README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`).

### Evergreen Website Restoration and Visual Polish

- **Claude (Anthropic, Claude Opus 5.5 via Claude Code):**
  - Restored the four Evergreen pages, `host.css`, the four-route matcher and the 404's Evergreen directory from commit `17e2002`, and restored the matching route-recovery tests (superseding the Buddy-only simplification above).
  - Redesigned only the Evergreen pages: rewrote `site/assets/css/host.css`, the four page layouts and their copy (pricing values unchanged), drew the three-tier pine logo and the "Fig. 1" workstation engraving as original inline SVG, and captured `references/analysis/evergreen-polish/`. No new fonts or downloaded images: headings use the visitor's Palatino-family system serif, body text a Helvetica/Arial system sans, labels the already-bundled IBM Plex Mono. Evergreen remains a fictional company and the site collects no data.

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
### Stage 5.2 (Self-Hosted Indic Font Subsets — Zero CDN)
- **`Noto Sans Tamil`** (`site/assets/fonts/noto-sans-tamil-400.woff2`, `noto-sans-tamil-600.woff2`) by The Noto Project Authors — **SIL Open Font License 1.1** ([`site/assets/fonts/NOTO-SANS-TAMIL-OFL.txt`](site/assets/fonts/NOTO-SANS-TAMIL-OFL.txt), Tamil subset extracted from `@fontsource/noto-sans-tamil@5.3.0`, upstream [notofonts/tamil](https://github.com/notofonts/tamil)).
- **`Noto Sans Devanagari`** (`site/assets/fonts/noto-sans-devanagari-400.woff2`, `noto-sans-devanagari-600.woff2`) by The Noto Project Authors — **SIL Open Font License 1.1** ([`site/assets/fonts/NOTO-SANS-DEVANAGARI-OFL.txt`](site/assets/fonts/NOTO-SANS-DEVANAGARI-OFL.txt), Devanagari subset extracted from `@fontsource/noto-sans-devanagari@5.3.0`, upstream [notofonts/devanagari](https://github.com/notofonts/devanagari)).
### Stage 5.3 (Hybrid Audio: Third-Party CC0 Recordings + Original Web Audio Synthesis)
- **Original Web Audio Synthesis (`site/assets/js/audio.js`):** Evergreen notification chimes, Buddy's Ending B restoration arpeggio, Ending C startup chime, memory repair confirmation/completion tones, subtle CRT power sweep, and synthesized fallbacks when samples are unavailable.
- **Third-Party Recorded Audio (`site/assets/audio/*.mp3`, all verified CC0 1.0 Universal, creators credited voluntarily; full per-file provenance in [`docs/SOUND-DESIGN.md`](docs/SOUND-DESIGN.md)):**
  - `key-01.mp3`–`key-05.mp3`, `enter.mp3` — *Keyboard Soundpack #1 [Typing and Single Keystrokes]* by **unicaegames** ([OpenGameArt](https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes), CC0 1.0).
  - `floppy-select.mp3`, `floppy-write.mp3`, `floppy-done.mp3` — *Amiga 600 floppy drive sounds* by **asie** ([OpenGameArt](https://opengameart.org/content/amiga-600-floppy-drive-sounds), CC0 1.0).
  - `lamp-on.mp3`, `lamp-off.mp3` — *Light Switch Turn On And Off SFX* by **FunnyDude** ([OpenGameArt](https://opengameart.org/content/light-switch-turn-on-and-off-sfx-0), CC0 1.0).
  - `computer-hum.mp3` — *Electronic device loop* by **qubodup** ([OpenGameArt](https://opengameart.org/content/electronic-device-loop), CC0 1.0).
  - `crt-static.mp3` — *Static* by **xhunterko** ([OpenGameArt](https://opengameart.org/content/static), CC0 1.0).
  - `crt-on.mp3` — *SFX - Circuit breaker* by **CleytonKauffman** ([OpenGameArt](https://opengameart.org/content/sfx-circuit-breaker), CC0 1.0).
  - `telephone-disconnect.mp3` — *Equipment Click* by **LFA** ([OpenGameArt](https://opengameart.org/content/equipment-click), CC0 1.0).
  - `crt-off.mp3`, `telephone-pickup.mp3`, `mechanical-click.mp3` — *Click sounds(6)* by **pauliuw** ([OpenGameArt](https://opengameart.org/content/click-sounds6), CC0 1.0).
- **Audio processing tool (dev-time only, outside repo dependencies):** `lamejs` (`1.2.1`, LGPL-3.0) run in scratch alongside Microsoft Edge `OfflineAudioContext` to trim, fade, normalize, and encode mono MP3 samples.
### Stage 1A–1B (Locked Master Visual Reference & Clean CRT Base Plate)
- **`references/master-reference.png` & `references/master-reference-source.jpg`:** User-supplied approved master concept artwork (`1024 × 576`, `16:9`, original JPEG `SHA-256: C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5`, lossless PNG `SHA-256: CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`). **AI Disclosure:** Generated using **ChatGPT Image Generation** during concept development (exact underlying model version not invented or claimed).
- **`references/analysis/master-annotated.png`, `crt-edit-mask.png`, `room-base-clean.png`, `crt-before-after.png`, `room-before-after.png`, `room-difference.png`, `crt-sticky-zoom.png`:** Derived technical production and verification assets produced locally using Windows `.NET System.Drawing` and Python 3 (analysis guides kept outside `site/`).
- **`site/assets/artwork/room-base.webp`:** Production desktop room base plate (`1024 × 576`, `619,602` bytes, verified bit-exact lossless `VP8L` WebP derived directly from `references/analysis/room-base-clean.png` via Chromium Edge headless Canvas `toDataURL('image/webp', 1.0)`). Every pixel outside the targeted CRT screen editing mask is bit-for-bit identical to `references/master-reference.png`.
- **Audio:** None in Stage 1B (deferred to Stage 4).

## Later Codex contributions

- **Codex (OpenAI)** restored the cinematic homepage and its Director’s Cut pricing scene, refined the desktop recovery controls, and ran local and live Vercel checks for those changes. Codex also reorganized the credits and preserved the detailed attribution above.
