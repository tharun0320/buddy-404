# STAGES.md — Gated Development Plan

Each stage requires completion of all deliverables, passing verification evidence in `docs/QA-REPORT.md`, an updated `docs/HANDOFF.md`, and **explicit human approval** before starting the next stage.

---

## Stage 0 — Foundation, Research, Docs, Routing & Deployment Setup
- **Responsible Agent:** Codex (executed initially by Antigravity during initialization)
- **Objectives:**
  - Verify official hackathon rules and research open-source skills/tools.
  - Initialize repo structure, documentation suite, and Git baseline.
  - Build the 4 genuine Evergreen pages (`/`, `/about/`, `/pricing/`, `/contact/`).
  - Build simple functional `site/404.html` (no-JS fallback + conservative route suggestion).
  - Configure `netlify.toml` and `preview.py` for genuine HTTP 404 handling.
  - Verify with automated Playwright HTTP & browser tests (`GET`/`HEAD` 200/404, edge cases, 360px, keyboard, no-JS).
- **Acceptance Criteria:** All Stage 0 checklist items verified locally; public deployment configured (and verified if deployment auth exists, otherwise documented as pending).

---

## Stage 1 — Original Visual Identity, 1995 Room & Buddy's First Screen
- **Responsible Agent:** Claude (with Antigravity review)
- **Objectives:**
  - Craft original 2.5D 1995 computer room SVG/CSS composition (beige CRT monitor, green phosphor Buddy face, wooden desk, keyboard, modem, floppy disk, desk lamp, warm initial lighting).
  - Style Buddy's opening dialogue screen, pathname readout, suggested-route UI, and escape controls inside `site/404.html` and `site/assets/css/buddy.css`.
  - Add subtle expressive reactions/states on Buddy's CRT face while preserving reduced motion and 360px responsiveness.
- **Dependencies:** Stage 0 approved.
- **Acceptance Criteria:** Authentic 1995 aesthetic (zero AI slop), Stage 0 HTTP/routing/accessibility invariants preserved, responsive `360px` & `1440px` screenshots reviewed.

---

### Stage 1O — Unified in-monitor terminal

- Supersedes the external desktop dialogue strip with one native in-glass interface. Preserves the photographic foundation accepted in the Stage 1O brief.
- Implements opening, conversation and standby. Makes room for future story layouts through the existing CRT and safety mounts.
- The Stage 1 freeze awaits explicit visual approval. Stage 2 requires separate authorization. [Stage 1O visual gate](VISUAL-ACCEPTANCE.md#6-stage-1o-unified-crt).

### Stage 1O.1 — Character-first CRT

The owner authorized a refinement of the unified CRT. Promote Buddy and the immediate choice, disclose the address and directory on demand, and preserve the frozen scene and Stage 0 recovery contracts. Stage 1O.1 visual sign-off and separate Stage 2 authorization are pending. [Visual gate](VISUAL-ACCEPTANCE.md#7-stage-1o1-character-first-crt).

## Stage 2 — Dialogue Engine, Evergreen Fabricated Page, Attack & Decision
- **Responsible Agent:** Codex (logic) + Claude (copy & sterile Evergreen transition visuals)
- **Objectives:**
  - Implement voluntary story opt-in (trace starts only after visitor continues).
  - Implement optional detour: **Investigate Evergreen's fabricated page** inside `404.html`.
  - Implement Evergreen intrusion sequence (lighting shift to sterile 2094 contrast) and critical choice: **Return home during attack** (flags Ending A eligibility) vs **Stay and rescue Buddy**.
- **Dependencies:** Stage 1 approved.
- **Acceptance Criteria:** State transitions deterministic, keyboard-accessible, early departures before attack never trigger Ending A.
- **Status:** implemented on `b131aff` — `story.js` state machine, 20 s trace gate, Evergreen takeover, fabricated page, warning, removal, confession, decision and a stable `rescue-ready` boundary. Awaiting story approval. [QA](QA-REPORT.md#21-stage-2-story-evergreen-takeover-and-decision), [Stage 3 contract](ARCHITECTURE.md#stage-3-integration-contract).

---

## Stage 3 — Floppy Backup, `REASON.TXT`, Four Endings & Persistence
- **Responsible Agent:** Codex (state/persistence) + Claude (ending presentations & lighting)
- **Objectives:**
  - Build 1.44 MB (`1,440 KB`) floppy selection UI with the 6 frozen files (`2,080 KB` total), disallowing empty or over-capacity backups and warning clearly if `PERSONALITY.SYS` is omitted.
  - Implement read-only `REASON.TXT` reveal (`CONTINUE? [Y/N] -> Y`, `arrivalTime - 1s` local clock timestamp, zero floppy space consumed).
  - Implement Endings A, B, C, and D with distinct golden-morning vs quiet-stillness visuals.
  - Implement `localStorage` progress (returning visitor behavior) + visible replay control + `?fresh=1` reset.
- **Dependencies:** Stage 2 approved.
- **Acceptance Criteria:** Exact file sizes & capacity math verified; abandoning unfinished sessions creates no permanent ending; `?fresh=1` resets only Buddy data.
- **Status:** implemented on `f9dc84e` — floppy rescue, backup utility with previews, exact capacity, REASON.TXT, Endings A–D, `localStorage` outcome, returning visitors, `?fresh` and Replay story. Awaiting end-to-end story approval. [QA](QA-REPORT.md#22-stage-3-rescue-reasontxt-and-endings).

---

## Stage 4 — Hardware Mini-Interactions, Sound, Terminal & Essential i18n
- **Responsible Agent:** Codex + Claude
- **Objectives:**
  - Build disk defragmentation sector puzzle and fictional dial-up modem disconnect interaction feeding into the Stage 3 rescue sequence.
  - Add optional Web Audio API retro SFX/ambient hum (muted by default, permanent visible mute toggle).
  - Add hidden terminal supporting `HELP`, `DIR`, `TYPE HIDDEN.SYS`, `HOME`, `RESET BUDDY`.
  - Add English, Tamil, and Hindi essential error explanation, navigation, and preference strings (must undergo translation review).
- **Dependencies:** Stage 3 approved.
- **Acceptance Criteria:** Puzzles completable via keyboard, pointer, and touch at `360px`; audio silent until user interaction; translations reviewed.
- **Status:** implemented on `3b1408f` — Buddy Sound Card, terminal (five commands), en/ta/hi recovery (translations **not yet reviewed**), telephone line inspection, interrupted-revelation recovery. Defragmentation deferred (ADR-030). Awaiting final QA. [QA](QA-REPORT.md#23-stage-4-sound-terminal-languages-and-side-quests).

---

## Stage 4.1 — The Director’s Cut

- **Scope** The approved [final screenplay](FINAL-SCREENPLAY.md), two skippable games integrated into the story, existing floppy backup, REASON.TXT and four endings.
- **Baseline** `23d247b` with 204 passing tests.
- **Handoff** Review the production storyboard and play the approved candidate locally. The independent Stage 5 audit requires explicit authorization.

---

## Stage 5 — Independent Browser, Mobile, Accessibility, Performance & Visual Audit
- **Responsible Agent:** Antigravity
- **Objectives:**
  - Full Playwright + `axe-core` + Lighthouse + DevTools inspection across desktop and `360px` mobile.
  - Keyboard-only walkthrough of every ending, `prefers-reduced-motion`, contrast checks, console/asset verification, and defect reporting/fix verification.
- **Dependencies:** Stage 4.1 story approval and explicit authorization.
- **Acceptance Criteria:** Zero critical/serious accessibility violations, zero console/asset errors, all endings and fallbacks verified.

- **Status.** Local Stage 5 audit passed after terminal focus and audio replay repairs. Public deployment and submission require Stage 6 authorization. [Final release audit](STAGE5-FINAL-AUDIT.md).

---

## Stage 6 — Final Deployment, Recording, Documentation & Submission
- **Responsible Agent:** Codex + Antigravity + Human Sign-off
- **Objectives:**
  - Final production deploy to Netlify and `curl -I` + DevTools `Doc` status `404` verification on live URL.
  - Finalize `README.md`, `CREDITS.md` (complete AI & asset disclosure), short project story, and optional 60-second walkthrough recording before **30 November 2026, 17:17 IST**.
- **Dependencies:** Stage 5 approved.
- **Acceptance Criteria:** Live HTTP `404` & `200` gates confirmed on public host; submission package ready for haX.baby dashboard.
