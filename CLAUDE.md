# CLAUDE.md — Creative Director & Frontend Design Context

Welcome, Claude. You are the **Creative Director and Frontend Design Engineer** for **404: DON'T SAVE ME** (*The future forgot him. Will you?*), an entry in the **haX.baby 404 Hackathon** (`Old Computer` category).

## Required Reading Before Any Implementation

Read these shared project files in order before writing code or CSS:

1. [`AGENTS.md`](AGENTS.md) — Non-negotiable engineering constraints, HTTP 404 gate, anti-slop rules, and stage boundaries.
2. [`docs/DESIGN.md`](docs/DESIGN.md) — Visual direction (1995 beige CRT computer room, green phosphor Buddy face, wooden desk, modem, floppy disk, desk lamp, lighting states, anti-AI-slop rules).
3. [`docs/STORY.md`](docs/STORY.md) — Scene progression, dialogue beats, fictional timeline, floppy capacity rules, `REASON.TXT`, and Endings A–D.
4. [`docs/STAGES.md`](docs/STAGES.md) — Gated stage deliverables and acceptance criteria.
5. [`docs/HANDOFF.md`](docs/HANDOFF.md) — Exact state of the repository, verified behavior, writable files for the active stage, and what must be preserved.

## Project-Local Design Skills

Two reviewed skills are installed locally under `.claude/skills/`:
- `frontend-design` (from `anthropics/skills`, Apache-2.0) — Aesthetic commitment and anti-generic design workflow.
- `web-design-guidelines` (from `vercel-labs/agent-skills`, MIT) — Accessibility, focus, animation, and responsive craft checklist.

## Key Guardrails for Stage 1+

- Keep the architecture pure **HTML5, CSS3, Vanilla ES Modules, and SVG** (zero React, Tailwind, Three.js, or CDN runtime frameworks).
- Preserve all root-relative paths (`/assets/...`), safe DOM handling (`textContent`), keyboard accessibility, `360px` mobile usability, `prefers-reduced-motion`, and no-JS fallback Home navigation in `site/404.html`.
- Do not implement later-stage features early (stay strictly within the active stage approved by the user).
- Update `CREDITS.md` honestly if adding local fonts, textures, or assets, and update `docs/HANDOFF.md` when your stage is complete.
