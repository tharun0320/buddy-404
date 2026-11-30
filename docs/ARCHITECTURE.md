# ARCHITECTURE.md — Technical Architecture & Contracts

**Project:** 404: NOT FOUND  
**Target Host:** Vercel Static Hosting (`vercel.json`, `outputDirectory: "site"`)  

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

### Vercel Static Hosting (`vercel.json`)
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
- Because no wildcard `200` SPA rewrite exists, Vercel serves all real files and directory indexes (`/`, `/about/`, `/pricing/`, `/contact/`, `/assets/...`, `/favicon.ico`) with **HTTP 200**.
- For any unmatched static path (shallow like `/pricng` or `/nope`, or deeply nested like `/a/b/c` or `/some/unknown/deep/path`), Vercel automatically serves `site/404.html` directly at the requested URL with **HTTP 404**—never redirecting (`301`/`302`) and never masking as `200 OK`.
- **Reserved `/api` platform note:** Vercel reserves the `/api/*` prefix for Serverless/Edge Functions; unmatched `/api/*` requests return Vercel's standard API error response rather than the static `site/404.html`. All non-`/api` website routes serve the custom 404 page with HTTP `404`.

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
- Stage 2: `story.js` (implemented — see §7)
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

## 7. Stage 2 story controller (`site/assets/js/story.js`)

**One authority.** `initStory()` holds the only narrative state (`scene`, `beat`, `step`) and the only dialogue source (`SCRIPT`). Buddy's face and dialogue (`initBuddy`), lighting (`setMood`) and the LED are called, never duplicated. `main.js` still does the mounting: `renderDisplay()` reads `story.view` and publishes `data-crt-mode` (`opening | conversation | takeover | standby`), `data-story-scene` and `data-signal` on `#room-stage`.

| Scene | Beats | Mood / LED | Advances by |
| :--- | :--- | :--- | :--- |
| `opening` | Stage 1O.1 recovery | warm / normal | Stay with Buddy |
| `conversation` | 3 approved + 2 new (the last is cut off) | warm / normal | talk choice; the cut-off line waits for the trace gate |
| `disturbance` | Buddy line + Evergreen notice | dim / standby | talk choice |
| `evergreen` | takeover card | sterile / normal | talk choice |
| `fabricated` | fake page + real suggestion | sterile / normal | fake control **or** talk choice (no reading timer) |
| `warning` | 2 Buddy beats + real suggestion | dim / standby | talk choice |
| `removal` | Evergreen log, 2 Buddy beats | sterile / error | talk choice |
| `confession` | 2 frozen lines | sterile / error | talk choice |
| `decision` | plea; Return home (real link) or Help Buddy | sterile / error | Help Buddy (600 ms guard) or Home |
| `rescue-ready` | acceptance line, no further choice | dim / error | Stage 3 |

- **Transitions.** `TRANSITIONS` lists the only allowed next scene. `go()` throws on anything else, except `reset()` back to `opening`.
- **Timeline.** `arrival = Date.now()` at init (local clock, memory only); `intervention = arrival - 1000`; `traceComplete = arrival + 20000`. The disturbance fires at `max(traceComplete, cut-off line done + 1200 ms)`.
- **Timers.** Every story timer captures the generation token (`gen`); any transition, reset or destroy bumps it and clears the set. Standby and a hidden tab cancel the pending interruption; power-on or visibility re-arms it (at least 1.2 s later). The flip clock is not involved.
- **Input safety.** A click while a line types completes it (no skip). Switching the glass between dark Buddy and light Evergreen holds the next choice for 500 ms (at most 2 luminance flips per second); the decision holds 600 ms. A replaced Evergreen control hands focus to the talk choice (or the panel), never to Home.
- **Fictional content.** Evergreen cards are built with `textContent`. The fake control is a `<button>` with no navigation, network or storage. Real navigation stays the allowlisted Home and suggestion links.
- **Events.** `buddy:stay-requested` keeps its `{ step, requestedPath }` payload, once per visitor-chosen beat. New: `buddy:story-scene` on `window` with `{ scene, previous, requestedPath, timeline }`.

### Stage 3 integration contract

- Listen for `buddy:story-scene` with `detail.scene === 'rescue-ready'`, or read `window.BUDDY_STORY.getState()`. `detail.timeline.intervention` is the `REASON.TXT` timestamp.
- Add rescue scenes to `SCRIPT` and `TRANSITIONS` after `rescue-ready` (today `null`) and give `rescue-ready` a choice that enters them. Keep the floppy, `REASON.TXT` and endings in their own module; the story only calls it.
- Ending A: Home activation while `getState().attackActive` is true. `BUDDY_STORY.reset()` is the replay and `?fresh=1` hook. Stage 2 stores nothing.

## 8. Stage 3 rescue, endings and persistence

- **Modules.** `backup.js` is pure (no DOM): `FILES`, `CAPACITY_KB`, `assess()`, `resolveEnding()`, and the never-throwing `readOutcome / writeOutcome / clearOutcome` for `buddy404.outcome`. `rescue-cards.js` builds the phosphor screens with `textContent`. `story.js` stays the only scene authority.
- **Scenes added.** `rescue-ready → rescue → backup → copying → revelation → ending-b | ending-c | ending-d`; endings and `returning` go back to `opening` only through replay. `rescue → backup` happens only on `buddy:floppy-requested` (the hotspot and mobile control dispatch it through `room-hotspots.js`; the CRT action dispatches the same event with the same detail). `backup → copying` only through a valid, once-only WRITE BACKUP. `revelation` resolves its next scene from the frozen selection.
- **Views.** `data-crt-mode="utility"` gives Buddy's DOS screens the glass (face steps aside on desktop); `data-ghost` hides the face for Ending D and returning A/D. The utility lives in the shared recovery panel, so mobile, standby and Readable view show the same controls below the glass.
- **Timers.** The copy uses the story's token-guarded timers (450 ms per file; instant with reduced motion). Standby or a hidden tab settles the copy to complete; the next step still needs a click. REASON.TXT and the endings never advance by time.
- **Ending A** is `story.onDeparture()`, called from a click listener on the recovery panel for plain activations of real links while `getState().attackActive`.
- **Public API.** `window.BUDDY_STORY`: `getState()` (adds `selection`, `committed`, `copyDone`, `ending`, `traceCompletedAt`), `reset()` (opening, keeps storage), `replay()` (clears `buddy404.outcome`, then opening).

### Stage 4 integration points

- Terminal `RESET BUDDY` → `window.BUDDY_STORY.replay()`. `HOME` → a real link to `/` (counts as a departure during the attack).
- Defrag and modem games can be inserted as scenes between `rescue` and `backup` in `TRANSITIONS`; the main story must keep working without them. The keyboard and telephone hotspots remain hidden until those features exist.
- `DIALUP.WAV` preview says "SOUND NOT AVAILABLE"; Stage 4 audio may add playback behind the permanent mute control.

## 9. Stage 4 modules

- **`audio.js`** — `initAudio()`: no `AudioContext` until `setEnabled(true)` from the Buddy Sound Card; one context for the page; `cue(name)` drops unknown, muted or too-quick repeats; `ambient(on)` records the story's wish and plays the hum only while enabled; muting stops all sources and suspends the context. Cues: `wake, sleep, dialogue, keyboard, lamp, evergreen-notification, corruption, telephone-disconnect, floppy-select, floppy-copy, restore, startup`. `window.BUDDY_AUDIO.getState()` for tests.
- **Story → sound.** `initStory({ sound })` calls `sound.cue()` on scene entry (`SCENE_SOUND`), once per spoken line and per copied file, and `sound.ambient()` (off for `SILENT` scenes and ghost screens). The audio controller holds no story state.
- **`side-quests.js`** — pure `runCommand(text, info)` (five commands) plus `buildTerminal` and `buildLineInspection`. `main.js` opens one optional panel at a time in the recovery panel (`data-side`, glass mode `utility`), pauses the story through the existing `onMonitor(false)` path (story `monitorOn` is false while a panel is open), and on close resumes, re-renders and returns focus to the opener. Escape closes; standby closes without resuming.
- **Availability.** Terminal: `opening, conversation, returning, ending-b/c/d` (keyboard hotspot or mobile Terminal control, event `buddy:terminal-requested`). Line: `rescue, backup` until disconnected (telephone hotspot or mobile control, `buddy:connection-requested`).
- **`i18n.js`** — `t(key, locale, vars)`, `pageName(path, locale)`, `getLocale('ta-IN') → 'ta'`. `[data-i18n]` / `[data-i18n-label]` elements get text and their own `lang`; `<html lang="en">` stays because the story is English. Initial language follows `navigator.language` (not stored). Tamil and Hindi move the recovery panel below the glass.
- **Story additions.** Scene `archive` (returning → archive → returning) shows a stored, unread REASON.TXT. `story.refresh()` re-labels the choice after a language change. `onDeparture()` now counts while a panel or standby pauses the story.
- **Record (still schemaVersion 1, additive).** Optional `log: { intervention, arrival, trace }` (validated: `intervention = arrival - 1000`, `trace ≥ arrival`) and `revealed` boolean on B–D. Stage 3 records without them stay valid.

## 10. Director’s Cut

[FINAL-SCREENPLAY.md](FINAL-SCREENPLAY.md) supersedes earlier story and presentation descriptions. The static custom 404, allowlisted host recovery, CRT geometry and non-JavaScript recovery use their existing entry points.

- The single controller in `story.js` exposes the screenplay ID through its state and the mounted UI. The telephone’s two phases share Screen 12, memory repair shares Screen 13, and the backup selection, copy and completion share Screen 15.
- Active time accrues while the document is visible, the monitor is on and the terminal is closed. Both the minimum active time and an explicit Screen 04 acknowledgment must pass before the interruption. Its actual wall timestamp goes into the existing outcome record.
- Screen 11 and the desktop telephone emit the same `buddy:connection-requested` event. Screen 14 and the desktop floppy emit `buddy:floppy-requested`. Each contextual button works in the shared mobile panel. Only the terminal uses the optional paused panel.
- The connection and repaired-block state live in memory for this playthrough. `backup.js` still owns selection validity, the 1,440 KB limit, the ending matrix and the existing `buddy404.outcome` schema. The renderer moves the same dialogue and controls between the monitor and the readable mount.
- The original asset and route trees serve the entire experience. The Evergreen cards and rescue simulations perform local transitions. The saved log can be recovered from its original timestamps after refresh.

## 11. Pre-deployment refinements (Stages 5.1–5.4)

- **Title & branding (Stage 5.1).** The CRT opening heading is `404: NOT FOUND` and `<title>` stays `404 – Not Found` across all scenes, games, and endings.
- **Multilingual visual parity (Stage 5.2).** English, Tamil (`ta`), and Hindi (`hi`) all render inside the identical desktop CRT and photographic room geometry without forcing Readable view, backed by self-hosted SIL OFL 1.1 `Noto Sans Tamil` and `Noto Sans Devanagari` font subsets and grapheme-safe typing (`Intl.Segmenter`). Readable view remains an independent accessibility toggle.
- **Hybrid hardware audio (Stage 5.3).** `audio.js` pairs 18 self-hosted CC0 1.0 recorded mechanical samples (`site/assets/audio/*.mp3`, lazy-loaded only after user opt-in) with original Web Audio synthesis behind the single `AudioContext` and permanent mute control. See [`SOUND-DESIGN.md`](SOUND-DESIGN.md).
- **Mobile interface polish (Stage 5.4).** Compact single-row monochrome hardware toolbar (`Lamp`, `Monitor`, `Terminal`, `Settings`) with `>= 44×44` CSS px targets and a collapsed-by-default in-flow Settings panel housing Sound Card, Language, Readable view, and Page details.
- **Buddy-only simplification (Final).** Removed the separate Evergreen corporate pages (`site/about/`, `site/pricing/`, `site/contact/`, `site/assets/css/host.css`) and replaced `site/index.html` with Buddy's connected home state (`data-page-mode="home"`, `CONNECTION: OK`, `HTTP 200`, no circular `Return home` self-link on opening, explicit `Replay story` reset when a saved outcome exists). Narrowed `VALID_ROUTES` in `routes.js` to `['/']` so deleted routes are never suggested, while preserving Evergreen's fictional `$49/month FREE PLAN` joke in `story.js` for pricing-like missing paths without linking to deleted pages.
