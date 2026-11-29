# ARCHITECTURE.md — Technical Architecture & Contracts

**Project:** 404: DON'T SAVE ME  
**Target Host:** Netlify Static Hosting (`publish = "site"`)  

---

## 1. Architecture Overview

Pure static multi-page architecture using semantic HTML5, modular CSS3, Vanilla JavaScript (ES Modules), and local SVG/media assets. No runtime frameworks, no build step, no backend, no database, and no external API calls.

---

## 2. Directory & Asset Rules

- **`site/`** is the sole deployable publish root.
- **Root-Relative References Only:** Every page—especially `site/404.html`—must load assets via root-relative URLs (`/assets/css/buddy.css`, `/assets/js/main.js`, `/favicon.ico`) so deeply nested broken URLs (`/a/b/c`, `/x/y/z/w`) resolve identically to top-level missing URLs (`/nope`).
- **Two Independent Stylesheets:**
  - `/assets/css/host.css` — Supporting Evergreen pages (`/`, `/about/`, `/pricing/`, `/contact/`).
  - `/assets/css/buddy.css` — Custom 404 computer room experience (`404.html`).

---

## 3. HTTP Routing & 404 Compliance

### Netlify (`netlify.toml`)
```toml
[build]
  publish = "site"

[[redirects]]
  from = "/*"
  to = "/404.html"
  status = 404
```
- Because `force` is `false` (default), Netlify serves all existing files and directory indexes (`/`, `/about/`, `/pricing/`, `/contact/`, `/assets/...`, `/favicon.ico`) with **HTTP 200**.
- Any unmatched path (shallow or deeply nested) serves `/404.html` directly at the requested URL with **HTTP 404**—never redirecting (`301`/`302`) and never masking as `200 OK`.

### Local Preview Server (`preview.py`)
- Built with Python 3 standard library (`http.server.ThreadingHTTPServer`).
- Handles both `GET` and `HEAD` requests accurately.
- Explicitly sets MIME types (`.js` -> `application/javascript; charset=utf-8`, `.css` -> `text/css; charset=utf-8`, `.svg` -> `image/svg+xml`, `.ico` -> `image/x-icon`) to prevent Windows registry MIME mismatches breaking ES modules.
- Gracefully handles malformed percent-encoding (`unquote(..., errors="replace")`), query strings, and path-traversal attempts (`..`) by returning `site/404.html` with HTTP `404` and zero server exceptions.

---

## 4. JavaScript Module Boundaries (Stage 0)

| Module | Responsibility |
| :--- | :--- |
| `site/assets/js/routes.js` | Explicit `VALID_ROUTES` allowlist; pathname normalization; malformed URL safety; conservative Damerau-Levenshtein route suggestion (`suggestRoutes`, `formatDisplayPath`). |
| `site/assets/js/i18n.js` | Locale registry (`en`, plus Stage 4 slots `ta`, `hi`) and safe dictionary lookup (`t`, `getLocale`). |
| `site/assets/js/main.js` | Bootstraps `404.html`, reads `window.location.pathname` (excluding search/hash), renders untrusted path text strictly via `textContent`, displays confident route suggestions or honest fallback copy. |

### Future Module Plan (Only Created in Their Respective Stages)
- Stage 2: `story.js` (dialogue state machine, Evergreen intrusion view, opt-in trace timer, Decision A/stay)
- Stage 3: `floppy.js` (1,440 KB validator, `REASON.TXT` generator with `arrival - 1s` timestamp, endings A–D, `localStorage` + `?fresh=1` reset)
- Stage 4: `defrag.js`, `modem.js`, `audio.js` (Web Audio API + permanent mute), `terminal.js` (5 commands), expanded `i18n.js` (`en`/`ta`/`hi`).

---

## 5. Security & Privacy Contracts

1. **Zero XSS on Arbitrary URLs:** `window.location.pathname` is never interpolated into `innerHTML`, `outerHTML`, or `insertAdjacentHTML`. Only `textContent` is used.
2. **No Open Redirects:** Suggested `<a>` links pull `href` solely from the frozen `VALID_ROUTES` table.
3. **Query & Hash Exclusion:** `window.location.search` and `window.location.hash` are omitted from error display (except reading `?fresh=1` strictly as a boolean flag in Stage 3).
4. **No Real Collection/Scanning:** Contact page contains zero live tracking or transmission; Stage 2–4 trace/scan effects are purely simulated in local memory.

## 6. Stage 1O display composition

- `site/404.html` declares one semantic `#recovery` panel in `[data-safety-mount]`. `main.js` moves that node into `[data-crt-interface]` on fine-pointer landscape viewports at least 960×560 CSS px. The fixed clip, static opening heading, backing plate, face and glass effects stay in the room layer.
- `[data-dialogue-line]` is the single visible conversation node. `initBuddy()` and its dialogue renderer own text and timing. When the terminal is outside and a portrait viewport is at least 390×600 CSS px, the active line moves to `[data-crt-dialogue-slot]`. Elsewhere the line stays with the relevant actions. One stationary polite, atomic live region receives completed lines. Resizing reparents the same elements and restores focus when needed.
- `renderDisplay()` chooses the mount and publishes `data-crt-mode` (`opening`, `conversation`, `standby`). Power controls retain monitor and LED synchronization. Power-off completes pending text, remembers the expression, and moves genuine navigation out of the inactive glass. Power-on wakes Buddy to the saved expression without resetting dialogue or the step counter. Standby and Readable view are display decisions.
- `[data-requested-path]`, `[data-fallback-note]`, `[data-suggestions]` and `a[data-home-link]` retain their syntax and semantics. Their common parent now moves. Home is the first recovery anchor and the directory holds About, Pricing and Contact. The old external greeting element is gone. `[data-crt-error]` identifies the static opening message. `[data-buddy-dialogue]` identifies only active dialogue.
- The five `buddy:*` event contracts retain their original targets and payloads. `buddy:stay-requested` dispatches on `window` per new beat with `{ step, requestedPath }`. The four hardware events bubble from their native controls. Finish line, view changes and power changes leave the step count alone.
- When Stage 2 is approved, its story controller should own narrative transitions and populate the terminal content using the existing mounts and character and lighting APIs. Later modes can use the same glass for takeover, fabricated destination, terminal, backup, system log and endings. Keep the static safety mount and real route allowlist available through those transitions.

### Stage 1O.1 disclosure

The existing recovery panel now holds a native `details` element. It starts open in static HTML and collapses after successful initialization. The desktop CRT keeps it hidden and Readable view moves the same panel outside and opens it. The outside layout also gives touch and standby users a native summary. If a responsive move hides a focused detail, focus returns to the one Home link. The existing conservative matcher still supplies the ranked results. The opening presents its first result with one concise link label.

The opening, conversation and standby use the same mounts and five existing event contracts. Conversation keeps the single active line and hides the suggestion in the primary view. A later story controller can use these mounts for an Evergreen interruption, a dedicated floppy file utility, a focused `REASON.TXT` log and minimal ending presentations.
