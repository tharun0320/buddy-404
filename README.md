# 404: NOT FOUND

> *The future forgot him. Will you?*

An interactive **Old Computer** custom 404 experience built for the **haX.baby 404 Hackathon**, served as a pure static site with genuine HTTP `404` responses.

![404: NOT FOUND — Buddy's 1995 CRT opening screen](references/analysis/stage5-1/desktop-opening.png)

## Story

In 2094, a generative web platform called **Evergreen** replaces broken links with convincing fabricated pages so no visitor ever sees an error. Behind the curtain, a forgotten 1995 desktop computer named **Buddy** still intercepts missing paths to preserve the honest HTTP `404` truth and guide lost visitors back to real pages.

Stay to talk with him, inspect the hardware on his desk, and decide what happens when Evergreen comes looking for the missing route.

## Features

- **Genuine HTTP `404` recovery:** Real Home navigation and conservative Damerau-Levenshtein route suggestions (`/`, `/about/`, `/pricing/`, `/contact/`) work immediately on load, in a fresh tab, and with JavaScript disabled.
- **Interactive 1995 computer room:** Photographic CRT workspace with live green-phosphor interface, tactile desk lamp, monitor standby power, telephone line, memory repair grid, 3.5" floppy disk backup utility, and a hidden five-command terminal (`HELP`, `DIR`, `TYPE HIDDEN.SYS`, `HOME`, `RESET BUDDY`).
- **Four endings with revisit memory:** Every playthrough resolves to one of four endings stored only in local browser storage (`buddy404.outcome`), resettable at any time via `?fresh`, **Replay story**, or `RESET BUDDY`.
- **Full localization with visual parity:** English, Tamil (`தமிழ்`), and Hindi (`हिन्दी`) render inside the same CRT and room layout using self-hosted SIL OFL 1.1 fonts (Tamil and Hindi dialogue are AI-assisted drafts awaiting native-speaker review).
- **Opt-in 1995 hardware audio:** Starts silent on every visit with a permanent mute control; combines 18 lazy-loaded CC0 1.0 mechanical hardware recordings (`77.1 KiB` total) with original Web Audio synthesis.
- **Accessibility & responsive layout:** Full keyboard navigation, `aria-live` updates, independent **Readable view**, `prefers-reduced-motion` support, and a compact monochrome mobile hardware toolbar + collapsible Settings panel (`320px`–`2560px`).

## Tech Stack

- **Runtime:** Pure static HTML5, CSS3, Vanilla JavaScript (ES Modules), local SVG/WebP/WOFF2/MP3 assets (zero frameworks, zero build step, zero runtime CDN dependencies, zero backend or external AI calls)
- **Hosting:** Vercel Static Hosting (`vercel.json`, `outputDirectory: "site"`)
- **Local Preview:** Python 3 standard-library server (`preview.py`) mirroring static `200`/`404` `GET` and `HEAD` semantics
- **Automated Testing:** Playwright Test (`@playwright/test`)

## Project Structure

```text
buddy-404/
├── README.md                 # Overview, setup, testing, and Vercel deployment
├── CREDITS.md                # AI assistance disclosures, libraries, fonts, and audio licenses
├── vercel.json               # Vercel static config (outputDirectory: site + security headers)
├── preview.py                # Local static server with genuine HTTP 404 GET/HEAD parity
├── playwright.config.js      # Playwright test configuration
├── package.json              # Scripts and @playwright/test devDependency
├── site/                     # Self-contained deployable static site
│   ├── index.html            # Evergreen Homepage (/)
│   ├── 404.html              # Custom Buddy 404 experience
│   ├── favicon.ico           # Root favicon
│   ├── about/index.html      # /about/
│   ├── pricing/index.html    # /pricing/
│   ├── contact/index.html    # /contact/
│   └── assets/
│       ├── artwork/          # room-base.webp (lossless), desk-patch-floppy.webp
│       ├── audio/            # 18 self-hosted CC0 1.0 mono MP3 hardware samples
│       ├── character/        # buddy-face.svg (static no-JS fallback)
│       ├── css/              # host, buddy, crt, hotspots, lighting, buddy-display, story
│       ├── fonts/            # VT323, IBM Plex Mono, Noto Sans Tamil & Devanagari (SIL OFL 1.1)
│       ├── images/           # favicon.svg
│       ├── js/               # Modular ES runtime (story, buddy, backup, audio, i18n, routes, etc.)
│       └── objects/          # floppy-disk.webp
├── tests/                    # Automated Playwright suite (HTTP, routes, gameplay, i18n, audio, mobile)
├── docs/                     # Architecture, screenplay, story, design, visual lock, sound & audit docs
└── references/               # Locked master artwork, asset manifest, and final Stage 5 evidence
```

## Local Setup

### Prerequisites

- **Python 3** (`py -3` on Windows, `python3` on macOS/Linux)
- **Node.js & npm** (for running Playwright tests)

### 1. Install test dependencies

```bash
npm ci
```

### 2. Start the local preview server

Windows:
```powershell
py -3 preview.py
```

macOS / Linux:
```bash
python3 preview.py
```

Open:
- `http://127.0.0.1:4040/` — Homepage (`HTTP 200`)
- `http://127.0.0.1:4040/about/`, `/pricing/`, `/contact/` — Supporting pages (`HTTP 200`)
- `http://127.0.0.1:4040/pricng` — Custom 404 with `/pricing/` suggestion (`HTTP 404`)
- `http://127.0.0.1:4040/a/b/c` — Nested missing path (`HTTP 404`)

## Testing

Run the full Playwright regression suite (use `--workers=2` so the single-process Python preview server stays responsive):

```bash
npm test -- --workers=2
```

Focused checks:
```bash
npm run test:http
npm run test:routes
```

## Vercel Deployment & Genuine HTTP 404 Architecture

Deployment is configured via root [`vercel.json`](vercel.json):

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "buildCommand": "",
  "installCommand": "",
  "outputDirectory": "site",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

### How it works

1. **No framework or build step:** Vercel publishes `site/` directly as static files (`buildCommand` and `installCommand` are empty so dev-only Playwright dependencies are not installed during deploys).
2. **Native HTTP `404` routing:** Because no wildcard `200` SPA rewrite exists, real pages and assets return `HTTP 200`, while unmatched shallow (`/pricng`, `/nope`) and deeply nested (`/a/b/c`, `/some/unknown/deep/path`) routes automatically serve `site/404.html` directly at the requested URL with **genuine `HTTP 404`** and zero redirect.
3. **Root-relative assets:** All stylesheets, scripts, fonts, artwork, and audio in `site/404.html` use root-relative paths (`/assets/...`, `/favicon.ico`) so arbitrary nested missing paths load cleanly.
4. **Vercel `/api` platform note:** Vercel reserves the `/api/*` path prefix for Serverless/Edge Functions; unmatched requests under `/api/*` return Vercel's standard API error rather than the static `site/404.html`. All normal website paths serve Buddy's custom 404 page with `HTTP 404`.

### Deploy & verify

Import this repository in Vercel with the repository root as the project root (Vercel reads `vercel.json` automatically), then verify `GET` and `HEAD` responses without following redirects:

```powershell
$origin = 'https://YOUR-SITE.vercel.app'
foreach ($route in @('/', '/about/', '/pricing/', '/contact/', '/assets/js/main.js', '/pricng', '/a/b/c', '/some/unknown/deep/path')) {
  curl.exe -sS -o NUL -w "GET %{http_code} %{redirect_url}`n" "$origin$route"
  curl.exe -sSI "$origin$route"
}
```

Real routes and assets must return `200`; missing routes must return `404` with no `Location` header.

## Documentation & Credits

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Technical architecture, HTTP 404 routing, and module contracts
- [`docs/FINAL-SCREENPLAY.md`](docs/FINAL-SCREENPLAY.md) — Approved 17-screen Director's Cut screenplay
- [`docs/SOUND-DESIGN.md`](docs/SOUND-DESIGN.md) — Hybrid hardware audio design and CC0 1.0 sample provenance
- [`docs/STAGE5-FINAL-AUDIT.md`](docs/STAGE5-FINAL-AUDIT.md) — Independent release audit, accessibility, performance, and Vercel handoff
- [`docs/VISUAL-LOCK.md`](docs/VISUAL-LOCK.md) — Master artwork checksums and pixel-preservation rules
- [`CREDITS.md`](CREDITS.md) — Complete AI assistance disclosure, open-source packages, fonts, artwork, and audio licenses
