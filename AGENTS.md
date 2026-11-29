# AGENTS.md — Shared Instructions for All Coding Agents

**Project:** 404: DON'T SAVE ME  
**Tagline:** *The future forgot him. Will you?*  
**Event:** haX.baby 404 Hackathon (`Old Computer` category)  
**Repository Mode:** Single shared repository; staged execution with explicit human approval between stages.

---

## 1. Frozen Project Scope

1. **Core Premise:** In 2094, a generative AI system named **EVERGREEN** auto-fabricates replacements for missing pages. A 1995 computer named **BUDDY** refuses to fabricate information, preserves genuine HTTP 404 errors, and accepts permanent deletion (`CONTINUE? [Y/N]` -> `Y`) one second before the visitor arrives.
2. **Host Website (`Evergreen`):** Four genuine human-written pages that remain trustworthy destinations:
   - `/` — Homepage
   - `/about/` — About Evergreen
   - `/pricing/` — Genuine, internally consistent pricing
   - `/contact/` — Contact page (no real personal data collection or external submission)
3. **Custom 404 Experience (`site/404.html`):** All interactive storytelling, hardware puzzles, endings, and route suggestions take place within this single custom 404 document served with a **genuine HTTP 404 status** for arbitrary shallow and nested nonexistent paths.
4. **Frozen Side-Quest Scope:**
   - **KEEP:** Real route finder (`routes.js`), optional Web Audio sound with permanent visible mute control (Stage 4), hidden terminal with ~5 commands (`HELP`, `DIR`, `TYPE HIDDEN.SYS`, `HOME`, `RESET BUDDY`) (Stage 4), and English/Tamil/Hindi essential navigation & help text (Stage 4; translations must be human-reviewed).
   - **DEFER:** Offline mode (only after core experience is complete and HTTP 404 status remains unaffected).
   - **REMOVE:** Shared guestbook, backend database, authentication, and public user-generated content.
5. **No Scope Creep:** Agents must not independently alter the frozen story, hardware mechanics, floppy disk sizes (`1,440 KB` capacity, 6 files totaling `2,080 KB`, separate read-only `REASON.TXT`), four endings (A, B, C, D), architecture, or design direction.

---

## 2. Agent Roles & Coordination

| Agent | Role | Primary Responsibilities |
| :--- | :--- | :--- |
| **Codex** | Lead Software Engineer | Architecture, state machine, gameplay logic, integration, HTTP routing, testing, deployment, technical docs. |
| **Claude** | Creative Director & Frontend Design Engineer | Original visual identity, art direction, character design, typography, cinematic composition, dialogue refinement, CSS/SVG craftsmanship. |
| **Antigravity** | Browser Experience & Independent Quality Engineer | Browser inspection, responsive testing (`360px`+), accessibility audits, interaction quality, visual critique, animation refinement, independent defect reporting. |

- **File Locking Rule:** Only one agent should modify the same file at a time. Check `docs/HANDOFF.md` and `git status` before starting work.
- **Unrelated Files Rule:** Do not modify unrelated files, global agent configurations (`~/.claude`, `~/.codex`, `~/.gemini`), or finished host pages outside the active stage's writable scope.

---

## 3. Architecture Constraints

- **Allowed Core Stack:** HTML5, CSS3, Vanilla JavaScript (ES modules), SVG, native browser animation APIs (`CSS Transitions/Animations`, `Element.animate()`), Web Audio API (Stage 4), `localStorage` for fictional game progress only (Stage 3), `@playwright/test` for testing, Netlify for static hosting.
- **Prohibited Stack:** Do **not** introduce React, Next.js, Angular, Vue, Tailwind CSS, Three.js, full game engines, backends, databases, authentication systems, or real generative AI APIs.
- **Assets & Dependencies:** Serve all essential assets locally from `/assets/...`. Avoid runtime CDN dependencies. Use root-relative URLs (`/assets/...`, `/about/`, `/`) in `site/404.html` and supporting pages so nested missing paths like `/a/b/c` resolve cleanly.
- **Security & Privacy:**
  - Never use the requested URL pathname as an unrestricted navigation target (`href`). Suggest only explicit entries from `VALID_ROUTES`.
  - Strip query parameters and fragments when displaying the requested pathname, and render untrusted strings strictly with safe DOM APIs (`textContent`).
  - Handle malformed percent-encoding (`%E0%A4%A`, `%ZZ`) and extremely long paths without throwing uncaught exceptions or breaking layout.
  - All threats/scans/deletions are purely fictional narrative simulations; zero real trackers, analytics, scanning, or personal data collection.

---

## 4. Coding, Accessibility & Originality Standards

- **Mandatory HTTP 404 Gate:** Every missing route (shallow or deeply nested) must return HTTP `404` for both `GET` and `HEAD`. Never configure an SPA `200` catch-all or redirect missing URLs to `/404.html`.
- **Resilient Navigation:** Real `<a>` elements for Home and route navigation must work immediately on load, in a fresh tab with zero history, and with JavaScript disabled.
- **Accessibility Baseline:** Full keyboard-only `Tab` flow, visible `:focus-visible` outlines, semantic landmarks (`header`, `nav`, `main`, `footer`), `aria-live` announcements for dynamic state changes, WCAG-compliant contrast, `prefers-reduced-motion` support, and `360px` mobile viewport usability without horizontal overflow. Audio must remain silent until explicitly enabled and expose a permanent mute control.
- **Anti-Slop & Originality:** Follow `docs/DESIGN.md`. Do not produce generic centered SaaS cards, decorative glassmorphism, random glowing orbs, generic gradient washes, or copy `haX.baby` starter samples (Lunar, Clover Lane, Side B) or third-party game UIs verbatim.

---

## 5. Stage Boundaries & Human Approval

Development follows the gated stages in `docs/STAGES.md`:
- **Stage 0** (Foundation, research, docs, host site, basic 404 & routing) -> **Stage 1** -> **Stage 2** -> **Stage 3** -> **Stage 4** -> **Stage 5** -> **Stage 6**.
- **Hard Gate:** Stop at the end of each stage and update `docs/HANDOFF.md` and `docs/QA-REPORT.md`. Do **not** begin the next stage until explicit human approval is granted.

---

## 6. Verification, Git & Disclosure Rules

- **Evidence Before Claims:** Never fabricate or extrapolate test outputs, browser checks, or HTTP status results. Only report a test or check as passing if you executed it after your final edit and observed all reported assertions pass. Explicitly document untested items and blockers.
- **Git Discipline:** Never commit `node_modules/`, credentials, API keys, `.env*`, or temp artifacts. Inspect `git diff` / `git status` before committing. Never push to remotes or publish externally without explicit user authorization.
- **Honest Disclosure:** Keep `CREDITS.md` strictly accurate—record every AI agent/tool, library, skill, and asset actually used and what it contributed. Never claim tools or assets were used prior to actual integration.
