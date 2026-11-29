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
- **Claude / Codex:** Planned for later stages per [`AGENTS.md`](AGENTS.md) (not yet invoked during Stage 0).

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

*(Future stages will append any local fonts, sound effects, or visual assets here upon actual inclusion.)*
