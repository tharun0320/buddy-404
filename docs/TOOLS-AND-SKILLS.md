# TOOLS-AND-SKILLS.md — Environment, Skills & Library Research

**Audit Date:** 29 November 2026  
**Working Environment:** Windows (`<workspace>/buddy-404`)

---

## 1. Local Environment Audit

| Tool | Availability | Observed Version / Details |
| :--- | :--- | :--- |
| **Git** | Installed | `git version 2.56.0.windows.2` (`user.name=tharun0320`, `user.email=[redacted-email]`) |
| **Node.js** | Installed | `v24.22.0` |
| **npm / npx** | Installed | `11.19.1` |
| **Python** | Installed (`py`) | `Python 3.15.0` via `py -3` (`python` alias points to Windows Store stub; use `py -3` on Windows) |
| **GitHub CLI (`gh`)** | Installed | `gh version 2.103.3` |
| **Browser** | Installed | Microsoft Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`); Chrome not present at default paths |
| **Codex CLI** | Not installed | `codex` not found on `PATH` |
| **Claude Code CLI** | Not installed | `claude` not found on `PATH` |
| **Netlify CLI** | Not installed | `netlify` not found on `PATH` (global npm is empty) |
| **Global Agent Plugins** | Pre-installed in Antigravity | `superpowers` (`v7.0.2-agy.a9b6a98c`, MIT), `chrome-devtools-plugin` (`v1.10.1`, Apache-2.0) |

---

## 2. Agent Skills Research & Installation Results

| Source Repository | Purpose & Compatibility | License | Maintenance / Status | Stage 0 Decision & Actual Install Result |
| :--- | :--- | :--- | :--- | :--- |
| **Anthropic Frontend Design**<br>https://github.com/anthropics/skills/tree/main/skills/frontend-design | Pure markdown design principles against templated AI layouts; compatible with Antigravity, Claude Code, Codex. | Apache-2.0 | Active official repo | **SELECTED (Project-Local).** Reviewed all 71 lines of `SKILL.md` (zero scripts/binaries). Installed via `npx skills add anthropics/skills --skill frontend-design -a antigravity claude-code codex --copy -y` into `.agents/skills/frontend-design` and `.claude/skills/frontend-design`. |
| **Vercel Agent Skills (`web-design-guidelines`)**<br>https://github.com/vercel-labs/agent-skills | Static 100+ rule UI/a11y/focus/keyboard/motion audit checklist (`web-design-guidelines`). Compatible across Antigravity, Claude Code, Codex. | MIT | Active official repo | **SELECTED (`web-design-guidelines` only).** Reviewed `SKILL.md` and `references/command.md` (pure markdown). Installed project-locally to `.agents/skills/web-design-guidelines` and `.claude/skills/web-design-guidelines`. **Rejected sibling skills** (`react-best-practices`, `vercel-optimize`, `deploy-to-vercel`, `react-native-skills`, `composition-patterns`, `react-view-transitions`) as React/Vercel-specific. |
| **Vercel Skills CLI (`skills`)**<br>https://github.com/vercel-labs/skills | Package manager (`npx skills`) for installing agent skills to project directories (`skills-lock.json`). | MIT | Active (`v1.9.1`, modified Nov 2026) | **USED ON DEMAND (`npx`)** at setup time; no global install performed. |
| **Obra Superpowers**<br>https://github.com/obra/superpowers | Composable workflow skills (`systematic-debugging`, `verification-before-completion`, `test-driven-development`, `writing-plans`). | MIT | Active (`v7.0.2-agy.a9b6a98c`) | **ALREADY INSTALLED GLOBALLY** in Antigravity (`~/.gemini/config/plugins/superpowers`). No duplicate project install required. |
| **Impeccable (`pbakaus/impeccable`)**<br>https://github.com/pbakaus/impeccable | Extended frontend design commands, slop detector CLI, and live mode. | Apache-2.0 | Active | **DEFERRED / NOT INSTALLED IN STAGE 0.** Inspected `README.md`: `npx impeccable install` downloads a native binary into `~/.impeccable/bin/`, sets agent hooks, and its live Apply fallback invokes `codex`/`claude` with sandbox bypass flags. Anti-slop guidance is already captured in `DESIGN.md` and `frontend-design`. Re-evaluate `npx impeccable detect` (CLI-only, no hooks) during Stage 5 audit if helpful. |
| **Microsoft Playwright MCP**<br>https://github.com/microsoft/playwright-mcp | MCP server exposing Playwright accessibility tree to agents. | Apache-2.0 | Active | **NOT INSTALLED.** Antigravity already provides `chrome-devtools-mcp` (`v1.10.1`) plus a built-in browser subagent, and `@playwright/test` handles repeatable automated tests directly. |

---

## 3. Website Libraries & Creative Tools Research

| Tool / Library | Purpose & Vanilla JS Fit | Registry / Latest Version | License | Stage 0 Decision & Reason |
| :--- | :--- | :--- | :--- | :--- |
| **Playwright (`@playwright/test`)**<br>https://github.com/microsoft/playwright | End-to-end HTTP `GET`/`HEAD` status checks + real browser DOM/viewport/no-JS/keyboard tests. Dev-only; zero runtime bundle impact. | `1.65.1` (npm, modified Nov 2026) | Apache-2.0 | **INSTALLED (`devDependency`).** Installed `@playwright/test@^1.65.1` in `package.json` for `tests/http.spec.js` and `tests/routes.spec.js`. |
| **axe-core (`@axe-core/playwright`)**<br>https://github.com/dequelabs/axe-core | Automated WCAG accessibility audit engine inside Playwright. | `4.14.1` (npm, modified Nov 2026) | MPL-2.0 | **DEFERRED TO STAGE 5.** Not needed for Stage 0 foundation; recommended for Stage 5 full a11y audit. |
| **Lighthouse**<br>https://github.com/GoogleChrome/lighthouse | Automated performance, accessibility, best-practices, and SEO scoring. | `13.6.0` (npm, modified Nov 2026) | Apache-2.0 | **DEFERRED TO STAGE 5.** Recommended via `npx`/CLI in Stage 5 performance & accessibility verification. |
| **98.css**<br>https://github.com/jdan/98.css | CSS-only Windows 98 component lookalike. | `0.1.21` (npm, modified Apr 2025) | MIT | **REJECTED.** Copies Windows 98 UI chrome verbatim; conflicts with original 1995 bespoke computer-room direction and haX.baby originality criteria. |
| **Motion**<br>https://github.com/motiondivision/motion | JS/WAAPI animation helper (~3.8 KB core). | `14.14.0` (npm, modified Nov 2026) | MIT | **REJECTED FOR STAGE 0.** Native CSS transitions/animations and browser `Element.animate()` (WAAPI) cover Stage 0–1 cleanly with zero dependency overhead. Re-evaluate only if later stages require complex spring orchestration. |
| **jsfxr (`sfxr.me`)**<br>https://sfxr.me/ | Retro procedural sound effect generator (MIT / Unlicense; exported `.wav` audio is unrestricted). | Web / CLI tool | Unlicense (jsfxr) / MIT (sfxr) | **DEFERRED TO STAGE 4.** Runtime prefers native Web Audio API synthesis; `jsfxr` may optionally author static `.wav` cues in Stage 4. |
| **Audacity**<br>https://www.audacityteam.org/ | Desktop audio editor for trimming/exporting static sound files. | Desktop application | GPLv2+ / GPLv3 (app; outputs unencumbered) | **DEFERRED TO STAGE 4.** Optional offline audio prep tool only; no runtime inclusion. |
| **Route String Matcher (`Levenshtein`)** | Fuzzy route matching for `/pricng`, `/abut`, `/contat`. | N/A | Project native | **NATIVE VANILLA JS.** Implemented directly in ~25 lines of ES module Damerau-Levenshtein DP inside `site/assets/js/routes.js` instead of pulling an external package. |

## Stage 4 actual tool use

- **Sound:** native Web Audio API synthesis only (`OscillatorNode`, `BiquadFilterNode`, noise buffers). jsfxr and Audacity were evaluated in Stage 0 but **not used**; no `.wav` files ship.
- **Testing and evidence:** `@playwright/test` with Microsoft Edge (fake clock, locale emulation, init-script stubs for missing or blocked APIs), curl for HTTP, the Claude desktop browser pane for live checks.
- **No new dependencies** were installed.
