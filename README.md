# 404: NOT FOUND

> *The future forgot him. Will you?*

An interactive **Old Computer** category entry for the **haX.baby 404 Hackathon** (29–30 November 2026).

In 2094, a generative AI web platform called **Evergreen** replaces broken links with convincing fabricated destinations. A forgotten 1995 desktop computer named **Buddy** intercepts missing routes to preserve the genuine HTTP `404` truth—knowingly risking permanent deletion to protect a stranger he has never met.

---

## Project Status

- **Current stage.** Stage 4.1 follows the approved [Director’s Cut screenplay](docs/FINAL-SCREENPLAY.md). Meet Buddy, face Evergreen and optionally disconnect its fictional line and repair Buddy’s memory before choosing what to save to the floppy. REASON.TXT and four endings complete the story. The five-command terminal, Sound Card and three-language recovery are available.
- **Preview.** Run `py -3 preview.py` and open [the production 404 at /pricng?fresh](http://127.0.0.1:4040/pricng?fresh). Acknowledge Buddy’s purpose to let the 20-second active trace finish. Home and any genuine route suggestion are usable from the opening.
- **Storyboard.** Review the [production desktop and mobile captures](references/analysis/stage4-directors-cut/README.md).
- **Replay / reset.** `?fresh`, **Replay story**, or the terminal's `RESET BUDDY` (asks first). All remove only Buddy's own `localStorage` key (`buddy404.outcome`). Sound always starts off.
- **Translations.** English, Tamil (`தமிழ்`), and Hindi (`हिन्दी`) cover the complete 404 experience (opening, dialogue, Evergreen screens, telephone/memory/backup games, `REASON.TXT`, all four endings, terminal, and accessible labels) inside the same CRT layout, using self-hosted SIL OFL 1.1 `Noto Sans Tamil` and `Noto Sans Devanagari` subsets. Tamil and Hindi dialogue remain AI-assisted drafts subject to native-speaker review.
- **Release status.** Local Stage 5 audit, Stage 5.1 title refinement, Stage 5.2 multilingual parity, and Stage 5.3 hybrid hardware audio passed. Stage 6 authorization is required for public deployment and live checks. [Release audit](docs/STAGE5-FINAL-AUDIT.md) · [Sound design & licenses](docs/SOUND-DESIGN.md).

---

## Tech Stack & Architecture

- **Frontend:** Static HTML5, CSS3, Vanilla JavaScript (ES Modules), inline/local SVG
- **Hosting & 404 Routing:** Netlify (`publish = "site"` + `status = 404` fallback to `/404.html` without SPA `200` rewrites)
- **Local Preview Server:** Python 3 (`preview.py`) mirroring Netlify's exact `200` / `404` `GET` and `HEAD` status semantics
- **Testing:** Playwright Test (`@playwright/test`)

Zero runtime frontend frameworks, zero build bundlers, zero backend/database, and zero external generative AI calls.

---

## Project Structure

```text
buddy-404/
├── AGENTS.md                 # Shared rules for Codex, Claude, and Antigravity
├── CLAUDE.md                 # Stage 1 creative/frontend guidance for Claude
├── README.md                 # Project overview, local run, and routing verification
├── CREDITS.md                # Honest AI, library, skill, and asset disclosures
├── netlify.toml              # Netlify publish directory + genuine HTTP 404 rule
├── preview.py                # Local static preview server with true 404 status
├── playwright.config.js      # Playwright test configuration
├── package.json              # Scripts and @playwright/test devDependency
├── docs/                     # Frozen concept, story, design, rules, stages, QA & handoff
├── site/                     # Deployable static publish directory
│   ├── index.html            # Evergreen Homepage (/)
│   ├── 404.html              # Custom Buddy 404 page
│   ├── favicon.ico           # Root favicon (prevents console 404s)
│   ├── about/index.html      # About Evergreen (/about/)
│   ├── pricing/index.html    # Genuine Evergreen Pricing (/pricing/)
│   ├── contact/index.html    # Evergreen Contact (/contact/)
│   └── assets/
│       ├── artwork/          # room-base.webp (locked, lossless), desk-patch-floppy.webp
│       ├── objects/          # floppy-disk.webp (extracted, lossless + alpha)
│       ├── character/        # buddy-face.svg (static no-JS fallback face)
│       ├── css/              # host.css, buddy.css (page), crt.css, hotspots.css, lighting.css, buddy-display.css
│       ├── js/               # main.js (init), routes.js, i18n.js, buddy.js, buddy-face.js, buddy-dialogue.js,
│       │                     # room controls, story.js, backup.js, rescue-cards.js, side-quests.js, audio.js
│       ├── images/           # favicon.svg
│       └── fonts/            # VT323 + IBM Plex Mono (SIL OFL 1.1)
├── references/               # Locked master artwork, manifest and per-stage QA evidence (not deployed)
└── tests/                    # Playwright: http, routes, stage1 (legacy behaviour), stage1f–1l, fixtures/ (dev harness)
```

---

## Local Setup & Running

### Prerequisites

- **Python 3** (tested on Python 3.15.0 via `py -3` on Windows; use `python3` on macOS/Linux)
- **Node.js & npm** (tested on Node v24.22.0 / npm 11.19.1)

### 1. Install test dependencies

```bash
npm install
```

### 2. Run the local preview server

Windows:
```powershell
py -3 preview.py
```

macOS / Linux:
```bash
python3 preview.py
```

Then open:
- `http://127.0.0.1:4040/` (Homepage — HTTP `200`)
- `http://127.0.0.1:4040/about/` (About — HTTP `200`)
- `http://127.0.0.1:4040/pricing/` (Pricing — HTTP `200`)
- `http://127.0.0.1:4040/contact/` (Contact — HTTP `200`)
- `http://127.0.0.1:4040/pricng` (Custom 404 + `/pricing/` suggestion — HTTP `404`)
- `http://127.0.0.1:4040/a/b/c` (Nested missing route — HTTP `404`)

### 3. Run automated tests

```bash
npm test -- --workers=2
```

Use 2 workers: the single-process `preview.py` can stall under the 6-worker default.

With the server running, the 404 experience is at http://127.0.0.1:4040/pricng (or any missing path).

---

## HTTP 404 Routing Setup (`netlify.toml`)

```toml
[build]
  publish = "site"

[[redirects]]
  from = "/*"
  to = "/404.html"
  status = 404
```

All asset references inside `site/404.html` and supporting pages use root-relative paths (`/assets/css/buddy.css`, `/assets/js/main.js`, `/favicon.ico`) so deeply nested broken paths such as `/some/unknown/deep/path` render properly without relative path breakage.

### Verify HTTP Status Codes

Local:
```powershell
curl.exe -I http://127.0.0.1:4040/
curl.exe -I http://127.0.0.1:4040/nope
curl.exe -I http://127.0.0.1:4040/a/b/c
```

Deployed Netlify URL:
```powershell
curl.exe -I https://YOUR-SITE.netlify.app/nope
curl.exe -I https://YOUR-SITE.netlify.app/a/b/c
curl.exe -I https://YOUR-SITE.netlify.app/pricng
```

---

## Disclosures & Credits

See [`CREDITS.md`](CREDITS.md) for AI assistance disclosures, open-source packages, project-level skills, and asset attribution.
