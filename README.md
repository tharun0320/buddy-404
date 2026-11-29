# 404: DON'T SAVE ME

> *The future forgot him. Will you?*

An interactive **Old Computer** category entry for the **haX.baby 404 Hackathon** (29–30 November 2026).

In 2094, a generative AI web platform called **Evergreen** replaces broken links with convincing fabricated destinations. A forgotten 1995 desktop computer named **Buddy** intercepts missing routes to preserve the genuine HTTP `404` truth—knowingly risking permanent deletion to protect a stranger he has never met.

---

## Project Status

- **Current Stage:** Stage 0 — Project Initialization & Technical Foundation (Host website, custom 404 foundation, conservative route matcher, local preview server, Netlify configuration, and automated tests).
- **Upcoming Stages:** Stage 1 (1995 computer room visual identity & Buddy's first screen), Stage 2 (dialogue, Evergreen conflict, decision), Stage 3 (floppy backup, `REASON.TXT`, four endings, persistence), Stage 4 (hardware mini-interactions, sound, terminal, i18n), Stage 5 (QA/a11y/performance audit), Stage 6 (final deployment & submission). See [`docs/STAGES.md`](docs/STAGES.md).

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
│       ├── css/              # host.css, buddy.css
│       ├── js/               # main.js, routes.js, i18n.js
│       ├── images/           # Local SVG/raster assets
│       ├── fonts/            # Local fonts (reserved for Stage 1+)
│       └── audio/            # Local audio (reserved for Stage 4)
└── tests/                    # Automated HTTP and browser Playwright tests
    ├── http.spec.js
    └── routes.spec.js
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
npm test
```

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
