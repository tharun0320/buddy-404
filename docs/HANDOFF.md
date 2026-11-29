# HANDOFF.md — Stage 1 -> Stage 2 (Codex + Claude)

**Last Completed Stage:** Stage 1 — Original Art Direction, Cinematic 1995 Environment & Buddy's Opening Screen *(Awaiting Human Visual Approval)*  
**Next Responsible Agent:** **Codex** (Lead Software Engineer — Stage 2 Dialogue Engine, Evergreen Fabricated Page, Attack & Decision) with **Claude** (Copy & Sterile Transition Polish)  
**Human Approval Required Before Starting Stage 2:** **YES (Mandatory Visual Approval Gate)**

---

## 1. Stage 1 Deliverables & Verified State

- **Cinematic 1995 Computer Room (`site/404.html`, `site/assets/css/buddy.css`):**
  - Unified 2.5D wooden desk room featuring Buddy's beige 1995 CRT monitor (vents, screws, deep bezel recess, curved phosphor glass, chin dials/power LED, `A:\` drive pedestal), articulated warm desk lamp (`#D9AA72` / `#E9D9AD`, interactive `warm`/`dim` toggle), stacked 3.5" floppy disks, wired mechanical keyboard, wired 2-button mouse on mousepad, external 28.8k dial-up modem + connected RJ-11 telephone cord & wall jack, `04:04` digital desk clock, and dark rainy night window.
  - Self-hosted SIL OFL 1.1 fonts (`VT323` + `IBM Plex Mono` 400/600) under `site/assets/fonts/` with zero CDN requests.
- **Buddy Character & Controller (`site/assets/js/buddy.js`):**
  - Original crisp-edge pixel phosphor face (`#buddy-face-svg`) with **8 reusable expression states** (`asleep`, `waking`, `neutral`, `curious`, `happy`, `worried`, `corrupted`, `relieved`) and reduced-motion-safe restrained blinking.
  - Clean public Stage 2 integration API exposed on `window.BUDDY_STAGE1`:
    - `setExpression(name)`
    - `setLighting(mode)` (`warm`, `dim`, plus pre-wired CSS tokens for `sterile`, `morning`, `silent`)
    - `setWhisper(text)`
  - `"Stay and talk to Buddy"` (`[data-talk-trigger]`) provides a warm 3-beat Stage 1 introduction and dispatches `window` custom event `buddy:stay-requested` (`{ detail: { step, requestedPath } }`).
- **Verified Tests:** `npm test` — **37 / 37 passed** (`tests/http.spec.js`, `tests/routes.spec.js`, `tests/stage1.spec.js`), plus visual inspection of 7 screenshots in `qa-screenshots/stage1/` across `1920x1080`, `1440x900`, `1280x720`, `390px`, and `360px`.

---

## 2. Stage 2 Writable Files & Integration Guidance

- **Writable:** `site/assets/js/story.js` (new Stage 2 dialogue & attack state machine), `site/assets/js/main.js`, `site/assets/js/buddy.js`, `site/404.html`, `site/assets/css/buddy.css`, `tests/`, `docs/QA-REPORT.md`, `docs/HANDOFF.md`, `CREDITS.md`.
- **Stage 2 Objectives (Only After Human Approval):**
  1. Attach voluntary story opt-in to `[data-talk-trigger]` / `buddy:stay-requested` (fictional trace must NEVER start before explicit opt-in).
  2. Implement the simulated **Evergreen fabricated page** detour inside `404.html` (clearly framed as Evergreen's fictional synthesis, never breaking real HTTP `404`).
  3. Trigger Evergreen's sterile intrusion (`setLighting('sterile')`, `setExpression('worried')`) and the critical decision: **Return home during attack** (flags Ending A eligibility; early departures before attack must NOT trigger Ending A) vs **Stay and rescue Buddy**.

---

## 3. Must Be Preserved Across Stage 2+

- All 4 genuine Evergreen host pages (`/`, `/about/`, `/pricing/`, `/contact/`), `site/assets/css/host.css`, `netlify.toml`, `preview.py`, and `site/assets/js/routes.js`.
- All Stage 0 & Stage 1 selectors and contracts: `[data-requested-path]`, `[data-fallback-note]`, `[data-suggestions]`, `a[data-home-link]`, `[data-buddy-face]`, `[data-room-stage]`, root-relative `/assets/...` URLs, safe `textContent` rendering, no-JS Home escape, keyboard-first Tab flow, `360px` zero overflow, and `prefers-reduced-motion`.
- **Do not implement Stage 3–4 items in Stage 2** (floppy backup game, `REASON.TXT`, Endings B–D, `localStorage`, defrag/modem puzzles, audio, terminal, i18n).
