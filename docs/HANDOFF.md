# HANDOFF.md — Stage 5.4 release candidate

**STAGE 5.4 MOBILE INTERFACE POLISH COMPLETE — READY FOR PUBLIC DEPLOYMENT**

Built on verified Stage 5.3 commit `bbe7a94` (237 passing tests). Rebuilt the cluttered multi-row mobile controls into a compact retro-game interface while preserving the desktop layout, mobile CRT close-up, Buddy's face, camera geometry, and all event contracts unchanged.

- **Compact hardware toolbar.** Single horizontal row (`Lamp`, `Monitor`, `Terminal`, `Settings`) with crisp monochrome SVG icons, visible text labels, `ON`/`OFF`/`STANDBY` status indicators, and `>= 44×44 px` touch targets across `320×568`, `360×740`, `390×844`, `430×932`, `768×1024`, and `844×390` landscape. Terminal automatically hides during attack/rescue states so the remaining 3 controls balance evenly.
- **Collapsible in-flow Settings panel.** Collapsed by default on mobile; holds `Buddy Sound Card`, `Language` (`EN`/`TA`/`HI`), `Readable view`, and `Directory and page details` with a clear `Close` action and `Escape` focus return. Never restarts or advances the story, never covers dialogue/games, and stays transparent on desktop (`0.0 px` desktop change).
- **Verification.** `npm test -- --workers=2` passed **245/245** (8 new tests in `tests/stage5-4-mobile.spec.js`), **9 rendered mobile `axe-core` scans** returned **0 violations**, genuine HTTP `404` responses and all **6/6** locked artwork checksums matched unchanged. See [Stage 5.4 before/after captures](../references/analysis/stage5-4-mobile/README.md).
- **Stage 6 gate.** Public deployment remains gated on explicit authorization; `.claude/launch.json` stays preserved and untracked.

---

## Stage 5.3 historical handoff

**STAGE 5.3 CINEMATIC SOUND DESIGN COMPLETE — READY FOR PUBLIC DEPLOYMENT**

Built on verified commit `6079c6a` (230 passing tests). Upgraded Buddy's single-`AudioContext` sound controller to a hybrid engine pairing `18` self-hosted, verified **CC0 1.0** mechanical hardware recordings (`78,994 B` / `77.1 KiB` total in `site/assets/audio/`) with existing original Web Audio synthesis.

- **Zero initial load impact.** Sound stays OFF by default (`0` audio bytes and `0` `AudioContext` before explicit opt-in). Core samples lazy-load and decode once after opt-in; scene samples lazy-load as needed; missing samples fall back cleanly to Web Audio synthesis.
- **Natural typing & emotional silence.** Dialogue typing uses 5 alternating Cherry keyboard recordings paced via `Intl.Segmenter` (~6.6–8.5 keys/sec, pausing on punctuation, silent under `prefers-reduced-motion`, immediate stop on finish/mute/language switch/scene change). Terminal typing ignores key repeats and paste bursts. `REASON.TXT` and Endings A/D enforce complete silence (`ambient: false, activeSources: 0`); Replay and `?fresh` reset sound to OFF.
- **Verification.** `npm test -- --workers=2` passed **237/237** (7 new tests in `tests/stage5-3-audio.spec.js`), verified across Edge, Firefox, and WebKit (graceful unavailable fallback), HTTP `404` responses and all 6 locked artwork SHA-256 hashes confirmed unchanged. See [docs/SOUND-DESIGN.md](SOUND-DESIGN.md) and [CREDITS.md](../CREDITS.md).
- **Human checks remaining.** Real-speaker and headphone listening review of the full playthrough remains pending; native Tamil/Hindi wording review and physical phone checks remain human checks. Stage 6 public deployment remains gated on explicit authorization; `.claude/launch.json` stays preserved and untracked.

---

## Stage 5.2 historical handoff

**STAGE 5.2 MULTILINGUAL VISUAL PARITY COMPLETE — READY FOR PUBLIC DEPLOYMENT**

Built on verified Stage 5.1 commit `35fc42e` (213 passing tests). Switching between English, Tamil (`தமிழ்`), and Hindi (`हिन्दी`) now preserves exact photographic room, full-bleed camera, CRT, Buddy face, lighting, hotspot, and `30 px` bottom-dock geometry (`0.0 px` delta across `1024×576`, `1366×768`, `1917×918`, and `1920×1080`) without forcing Readable view or moving dialogue below the monitor.

- **Root cause fixed.** Removed `&& locale === 'en'` from `inGlass` in `site/assets/js/main.js`, locked the desktop bottom dock to `30 px` across locales, added self-hosted SIL OFL 1.1 `Noto Sans Tamil` and `Noto Sans Devanagari` WOFF2 subsets (`unicode-range` on-demand loading; `0` extra font bytes on English), switched `buddy-dialogue.js` to grapheme-cluster-safe typing via `Intl.Segmenter`, and wired complete EN/TA/HI localization across all screenplay beats, games, `REASON.TXT`, endings, terminal, and accessible labels with in-place live language switching that preserves every piece of state.
- **Verification.** `npm test -- --workers=2` passed **230/230** (17 new Stage 5.2 tests in `tests/stage5-2-i18n.spec.js`), **27 rendered `axe-core` 4.14.1 scans** across EN/TA/HI reported **0 violations**, all **6 locked artwork SHA-256 checksums** matched, and 11 side-by-side comparison plates were inspected in [Stage 5.2 evidence](../references/analysis/stage5-language-parity/README.md).
- **Remaining human checks.** Tamil and Hindi dialogue translations remain AI-assisted drafts subject to native-speaker review; physical phones, screen-reader speech, and real-speaker listening remain human checks. Stage 6 public deployment remains gated on explicit authorization; `.claude/launch.json` stays preserved and untracked.

---

## Stage 5.1 historical handoff

**STAGE 5.1 TITLE REFINEMENT COMPLETE — READY FOR PUBLIC DEPLOYMENT**

Built on verified Stage 5 commit `9f651d5` (213 passing tests). Public-facing branding now uses **`404: NOT FOUND`** on the CRT opening screen, `README.md`, host page footers/privacy notice, `package.json`, and current project documentation, with HTML document title **`404 – Not Found`** preserved across the entire 404 experience (opening, dialogue, games, and endings).

- **Narrative protection preserved.** Screen 10 dialogue (`"You should go home now. The real pages still work. Don't save me."`) and all historical development records remain untouched.
- **Verification.** `npm test -- --workers=2` passed **213/213**; 16 direct local GET/HEAD HTTP checks confirmed `200` on real routes and genuine `404` without redirects on missing routes; all six locked artwork SHA-256 checksums matched unchanged; desktop (`1366×768`) and mobile (`390×844`) opening captures inspected in [Stage 5.1 evidence](../references/analysis/stage5-1/desktop-opening.png) and [mobile opening](../references/analysis/stage5-1/mobile-opening.png).
- **Stage 6 gate.** Public deployment has not been run and remains gated on explicit human authorization. `.claude/launch.json` remains preserved and untracked.

---

## Stage 5 historical handoff

**STAGE 5 PASSED — READY FOR PUBLIC DEPLOYMENT**

The Director’s Cut baseline `8f83c28` passed 212 tests. The audited candidate passed **213 tests**, with 67 focused story and system tests, 20 rendered axe scans with zero violations and 104 direct local HTTP checks. All six locked artwork checksums matched.

- Only two production repairs were needed. Terminal history gained an accessible keyboard focus stop, and Replay starts a new run in silence.
- Stage 6 requires explicit authorization. The project has no configured Git remote. Public source, deployment and live HTTP gates remain open. The official submission deadline is 30 November 2026 at 17:17 IST. [Official problem statement](https://hax.baby/hack404/problem)
- Physical phones, assistive-technology use, real-speaker listening and native Tamil and Hindi review remain human checks.
- [Audit verdict and Netlify instructions](STAGE5-FINAL-AUDIT.md) · [Focused evidence](../references/analysis/stage5/README.md) · [Local production preview](http://127.0.0.1:4040/pricng?fresh)

---

## Stage 4.1 historical handoff

Stage 4.1 is ready for the owner’s story approval. Baseline was `23d247b` with 204 passing tests. The Director’s Cut passed 212 tests. Stage 5 remains a separate gate.

- Play the [production preview](http://127.0.0.1:4040/pricng?fresh) using `py -3 preview.py`. Acknowledge Buddy’s purpose, then wait for the active trace. At the decision, Return home takes the real route immediately. Help Buddy leads to the optional telephone and memory games, then the floppy and REASON.TXT.
- Read the [exact screenplay and transition table](FINAL-SCREENPLAY.md), [desktop and mobile storyboard](../references/analysis/stage4-directors-cut/README.md) and [Stage 4.1 verification](QA-REPORT.md#24-stage-41-the-directors-cut).
- The three introduction beats replace the longer conversation. Evergreen’s takeover and fabricated destination share one screen. Buddy’s warning, decommission notice and confession each have one beat. The copy runs within the same backup utility.
- The entry document and runtime changes are in `site/404.html`, `story.js`, `main.js`, `rescue-cards.js`, `side-quests.js`, `audio.js`, `hotspots.css` and `story.css`. Copy and transition updates span the Stage 1, 1L, 1M, 1M.1, 1N, 1O, 2, 3 and 4 specs. The Director’s Cut regressions are in `tests/directors-cut.spec.js`.
- The six locked assets matched their manifest checksums. The project still uses the original real host pages, 64-combination backup logic, outcome key and HTTP routing.
- Independent accessibility, performance, physical-device and listening checks await Stage 5 authorization. Tamil and Hindi recovery drafts still need native-speaker review.

---

## Stage 4 historical handoff

**Stage 4 ready for final QA.** Built on `3b1408f` (187 tests). Final suite **204 passed**. Stage 5 has not started and needs separate authorization.

- **Play it.** `py -3 preview.py` → [http://127.0.0.1:4040/pricng?fresh](http://127.0.0.1:4040/pricng?fresh). Buddy Sound Card, Language and Readable view sit in the bottom row; click the keyboard for the terminal; click the telephone during the rescue.
- **New files.** `site/assets/js/audio.js`, `site/assets/js/side-quests.js`, `tests/stage4.spec.js`, `references/analysis/stage4/`. Changed: `404.html`, `main.js`, `story.js`, `backup.js`, `rescue-cards.js`, `i18n.js`, `story.css`, `buddy.css` (standby dock row), and the Stage 1F/1L/1M/1O/3 tests noted in QA §23.
- **For Stage 5.** Have native speakers review the Tamil and Hindi strings; run axe/Lighthouse; listen to the cues on real speakers; test on real phones. Defrag stays deferred unless the owner asks for it.
- [ARCHITECTURE §9](ARCHITECTURE.md#9-stage-4-modules), [STORY §8](STORY.md#8-stage-4-additions-no-frozen-rule-changed), [ADR-030](DECISIONS.md#adr-030--stage-4-synthesized-sound-one-optional-panel-defrag-deferred).

---

## Stage 3 historical handoff

**Stage 3 ready for end-to-end story approval.** Built on `f9dc84e` (163 tests). Final suite **187 passed**. Stage 4 has not started and needs separate authorization.

- **Play it.** `py -3 preview.py` → [http://127.0.0.1:4040/pricng?fresh](http://127.0.0.1:4040/pricng?fresh). Stay with Buddy through Evergreen (20 s gate), Help Buddy, select the Buddy v0.1 disk, choose files, WRITE BACKUP, open REASON.TXT, close it.
- **Endings.** B = personality + visitor; C = personality without visitor; D = no personality; A = following a real link during the attack. Details: [STORY §7](STORY.md#7-stage-3-implementation-notes).
- **Files.** New: `site/assets/js/backup.js`, `site/assets/js/rescue-cards.js`, `tests/stage3.spec.js`, `tests/stage3-logic.spec.js`, `references/analysis/stage3/`. Changed: `story.js`, `main.js`, `story.css`, `tests/stage2.spec.js` (rescue-ready is no longer the end).
- **Stage 4 hooks.** `BUDDY_STORY.replay()` for `RESET BUDDY`; optional scenes between `rescue` and `backup`. [ARCHITECTURE §8](ARCHITECTURE.md#stage-4-integration-points).
- **Preserve.** Locked artwork hashes, the frozen inventory and matrix, the one-key storage rule, the early-leaver rules and the single recovery panel.

---

## Stage 2 historical handoff

**Stage 2 ready for story approval.** Built on `b131aff` (146 tests). Final suite **163 passed**. Stage 3 has not started and needs separate authorization.

- **Story.** Opening (unchanged) → five-beat conversation → trace-gated disturbance → Evergreen takeover → fabricated page (`/pricng`: FREE PLAN at $49/month beside the real Pricing link) → Buddy's warning → removal log → unfinished confession → Return home or Help Buddy → stable `rescue-ready`.
- **Files.** New: `site/assets/js/story.js`, `site/assets/css/story.css`, `tests/stage2.spec.js`, `references/analysis/stage2/`. Changed: `site/404.html` (story card, takeover screen, stylesheet link) and `site/assets/js/main.js` (the intro moved into the story; mounting reads `story.view`).
- **Preview.** `py -3 preview.py --port 4040`, then [http://127.0.0.1:4040/pricng](http://127.0.0.1:4040/pricng). The takeover needs 20 s after arrival.
- **Stage 3 starts at** the [ARCHITECTURE §7 contract](ARCHITECTURE.md#stage-3-integration-contract): `buddy:story-scene` (`rescue-ready`), `BUDDY_STORY.getState()`, `timeline.intervention`, `attackActive`, `reset()`.
- **Preserve.** Locked artwork hashes, the five `buddy:*` events, the single recovery panel, the 20 s gate, the no-storage rule for early leavers, and the reserved Stage 3 reveal.
- [QA §21](QA-REPORT.md#21-stage-2-story-evergreen-takeover-and-decision), [ADR-028](DECISIONS.md#adr-028--stage-2-story-is-one-table-driven-controller-over-the-existing-crt), [STORY §6](STORY.md#6-stage-2-implementation-notes-documented-additions-no-frozen-rule-changed).

---

## Stage 1O.1 historical handoff

**Stage 1O.1 ready for visual approval.** The owner accepted the Stage 1O in-monitor architecture and requested a quieter opening that puts Buddy first. The Stage 1O.1 presentation awaits visual approval. Stage 2 requires separate authorization.

- Stage 1O baseline `f1a58b3030697d0d9528cc2fbc253fd8a39d7c74` passed 145 tests. The refinement preserves the room, original face geometry, camera and the existing recovery and Buddy event contracts.
- The opening keeps a larger Buddy, the 404 title and error line, Return home, Stay with Buddy and one genuine suggestion. Readable view or the native details summary reveal the requested address and real directory. The approved introduction proceeds in the same conversation state, with only the current beat and choices prominent.
- Use [the local production preview](http://127.0.0.1:4040/pricng), [the CRT comparison](../references/analysis/stage1o1/before-after.png), and [Stage 1O.1 QA](QA-REPORT.md#20-stage-1o1-character-first-crt).

**After approval** reuse the CRT mounts, story opt-in event, Buddy and lighting controllers for the Stage 2 takeover and visitor choice. Stage 3 and 4 systems have their own gates.

---

## Stage 1M and 1M.1 historical handoff

**Desktop correction:** Stage 1M.1 — Full-Bleed Desktop Cinematic Viewport

- **Root cause:** a contain-fit 16:9 room inside a scene shortened by the readout gave 235 px bars per side at 1917×918.
- **Fix:** a cover-style desktop camera (`--s` on `.scene` in `buddy.css`), shared by both stages, with a protected band (x 262–983, y 98–532). Unusually wide or short windows get a centred room plus a blurred extension of the same image. The readout blends in through a gradient, and mobile is unchanged.
- **Results:** 0 px side bars at all ordinary desktop sizes, including 1917×918.
- **Tests:** `tests/stage1m1.spec.js`; full suite **130/130** (2 workers).
- **Details:** ADR-024, QA §17, `references/analysis/stage1m1/`.

**Stage 1M baseline:** Stage 1L `746227c20bef518a8ca0171ed4afb3c79538a4c3` (reviewed and recommended for approval, and owner authorized Stage 1M).

**Approval record (from the project conversation):**
- Stages 1C–1F: approved by the project owner.
- Stages 1G–1L: reviewed and recommended for approval, with the next stage authorized each time.
- Stage 1M and 1M.1: reviewed and recommended for approval in the Stage 1N authorization.

---

## 1. Stage 1M Result

- **Mobile camera** (`@media (max-width: 760px), (orientation: portrait), (max-height: 500px)` in `buddy.css`, mirrored in `main.js`):
  - **Crop:** `--cam-x: 316; --cam-y: 84; --cam-w: 416; --cam-h: 416` (master px), applied to both stages by one CSS formula. Every layer keeps its master geometry, with no separate artwork and no transform.
  - **In shot:** the whole monitor, the sticky note, and the top of the keyboard and desk; peripheral props are cropped.
- **Readable:**
  - CRT `h1` ≥ 20 CSS px (27 at 390); prompt ≥ 14 px.
  - Readout dialogue 16 px, path 14 px; all mobile targets ≥ 44×44.
  - During conversation the full line shows in the readout (replacing the greeting), and the CRT keeps the headline.
- **Mobile room controls** (`.recovery__room-controls > .room-control[data-room-control]`):
  - Desk lamp: same `buddy:lamp-requested`, same controller, shared `aria-pressed`.
  - Monitor: same `setMonitor`, shared `aria-pressed`.
  - Visible state text is ON / OFF / STANDBY.
  - The physical hotspots drop out of the mobile layout and tab order.
  - Terminal, telephone and floppy controls are present, hidden and inert: activate them by removing `hidden`.
- **Shared wiring:** `initRoomHotspots(main.page)`; lighting and floppy use `eventRoot: main.page`; `initRoomLighting` accepts several lamp buttons.
- **Desktop:** unchanged composition; the readout is 13 px up to 1366 px wide and 14 px above, with a bordered suggestion link.
- **Dialogue fix:** intro beat 2 changed "the 28.8k modem" to "the old telephone line". Before and after are in `ADR-023`; `STORY.md` is unchanged because the line isn't in it.
- **Evidence** (`references/analysis/stage1m/`):
  - `mobile-before-after-360.png`
  - `mobile-viewports.png`
  - `mobile-states-390.png`
  - `desktop-regression-1024.png`
  - `mobile-390x844-full.png`
  - `desktop-1280x720.png`
  - `mobile-audit.json`
  - `stage1m-verify.mjs`
- Details: QA §16; manifest `stage1mMobileCamera`.

## 2. Must Be Preserved

- Locked artwork and floppy assets; ADR-013 to ADR-023.
- Stage 0 contracts; the five `buddy:*` events; the shared 1024×576 coordinate system and the camera variables.

## 3. Automated Tests

- `npm test -- --workers=2`: **117 passed, 0 failed, 0 skipped**.
- Repeats: wake/expression ×10 = 80/80; resize/orientation/shared state ×10 = 20/20.

## 4. Known Limitations

- Testing was emulation only (Edge via Playwright); no real phones.
- There is no `viewport-fit=cover`.
- The close-up intentionally crops the clock, plant, lamp and telephone.
- The harness file name still says "keyboard".
