# DECISIONS.md — Architecture & Scope Decision Log

Chronological log of Stage 0 architectural and implementation decisions.

---

## ADR-001: Pure Static HTML/CSS/Vanilla ES Modules Architecture
- **Decision:** Build the entire deployable site under `site/` with plain HTML5, CSS3, SVG, and Vanilla ES Modules—zero build step, zero frameworks, zero CDN runtime dependencies.
- **Reason:** Eliminates SPA HTTP `200` routing traps, guarantees instant loading for the 15-point Accessibility & Performance rubric, and keeps every file directly inspectable by all three agents.

## ADR-002: Genuine HTTP 404 Routing on Netlify & Local Preview Parity
- **Decision:** Configure `netlify.toml` with `publish = "site"` and `[[redirects]]` mapping `from = "/*"` to `to = "/404.html"` with `status = 404` (without `force = true`), paired with `preview.py` mirroring `GET` and `HEAD` `200`/`404` responses and explicit MIME types on Windows.
- **Reason:** Satisfies mandatory haX.baby Containment Gates 01 & 02 and resolves Windows Python `mimetypes` quirks where `.js` could otherwise serve as `text/plain`.

## ADR-003: Root-Relative Asset URLs + Root Favicon
- **Decision:** All stylesheet, script, navigation, and icon links in `site/404.html` and host pages use root-relative paths (`/assets/...`, `/favicon.ico`), and include both `site/favicon.ico` and `site/assets/images/favicon.svg`.
- **Reason:** Nested missing paths (e.g. `/a/b/c`, `/some/unknown/deep/path`) fail to resolve relative `assets/...` links and browsers emit console 404 errors if `/favicon.ico` is missing.

## ADR-004: Conservative Damerau-Levenshtein Route Matcher (`routes.js`)
- **Decision:** Implement a small zero-dependency optimal string alignment (Damerau-Levenshtein) matcher against an explicit `VALID_ROUTES` allowlist (`/`, `/about/`, `/pricing/`, `/contact/`) instead of installing an npm string library.
- **Key Guardrails:**
  - Require minimum token length >= 3 for fuzzy comparisons so `/a/b/c` never false-matches.
  - Exclude `/` (`home`) from fuzzy matching (match `home`/`index` aliases exactly only) so arbitrary paths like `/some/unknown/deep/path` (where `some` is edit-distance 1 from `home`) do not generate false `Home` suggestions—Home is already permanently visible as the primary escape button.
  - Reject ambiguous ties or weak similarity (`similarity < 0.68` or `distance > 2`).
  - Strip query strings and fragments from display, handle malformed `%`-encodings gracefully without throwing, truncate overlong display strings safely, and always set `textContent` (never `innerHTML`).

## ADR-005: Project-Local Skills & Minimal Testing Dependencies
- **Decision:** Install `@playwright/test` (`1.65.1`) as the sole Stage 0 `devDependency` and install `frontend-design` + `web-design-guidelines` strictly at project scope (`.agents/skills/`, `.claude/skills/`). Defer `axe-core`, `lighthouse`, `jsfxr`, and `Audacity` to Stages 4–5; reject `98.css` and `motion`.
- **Reason:** Avoids global side effects, keeps Stage 0 lean, and preserves creative originality.

## ADR-006: Frozen Side-Quest Scope & Translation Safety
- **Decision:** Keep route finder (`routes.js`), muted-by-default sound (Stage 4), 5-command terminal (Stage 4), and EN/TA/HI essential UI (Stage 4); defer offline mode; remove guestbook/database/auth. In Stage 0, `i18n.js` establishes the minimal locale contract defaulting to `en` without publishing unreviewed Tamil/Hindi copy prematurely.

## ADR-007: Layered Handcrafted SVG + CSS 2.5D Room Architecture (Stage 1)
- **Decision:** Render the 1995 computer room using handcrafted layered SVG hardware + CSS lighting/materials rather than static bitmap/raster backgrounds or a WebGL/canvas engine.
- **Reason:** Keeps Buddy's curved CRT screen a genuine semantic HTML/SVG viewport (full accessibility, text selection, responsive typography down to `360px`, zero text-in-canvas issues), guarantees sharp vector detail at any DPI with minimal asset weight, and enables Stage 2–4 lighting shifts (`data-lighting`) and interactive hardware props without regenerating raster art.

## ADR-008: Self-Hosted SIL OFL 1.1 Fonts Under `/assets/fonts/` (Stage 1)
- **Decision:** Self-host Latin WOFF2 subsets of `VT323` (`17.9 KB`) and `IBM Plex Mono` (`400`: `14.6 KB`, `600`: `15.6 KB`) locally under `site/assets/fonts/` alongside their `OFL.txt` license files.
- **Reason:** Delivers authentic 1995 CRT display character paired with razor-sharp monospace legibility on `360px` mobile while obeying the zero runtime CDN rule and fast-load rubric.

## ADR-009: Keyboard-First DOM Order with CSS Grid Spatial Placement (Stage 1)
- **Decision:** Place Buddy's CRT unit (`a[data-home-link]`, suggested route, `Stay and talk to Buddy`) first in `<main>` DOM order while positioning the left/right desk hardware visually via CSS Grid `grid-template-areas`.
- **Reason:** Lets keyboard and screen-reader visitors reach `Return home` within 2 `Tab` presses before stepping into optional interactive room props.

## ADR-010: Clean Stage 1 -> Stage 2 Continuation Hook (`buddy:stay-requested`)
- **Decision:** Implement `"Stay and talk to Buddy"` as a complete 3-beat Stage 1 introductory conversation (zero development placeholders or premature Evergreen attack) that also dispatches `window` custom event `buddy:stay-requested` and exposes `window.BUDDY_STAGE1` (`setExpression`, `setLighting`, `setWhisper`).
- **Reason:** Gives Stage 1 visitors a warm, functional interaction today while giving Stage 2 (`story.js`) a clean attach point without refactoring `404.html`.

## ADR-011: Pivot to Art-First Reference-Locked 2.5D Raster Production (Stage 1A, Supersedes ADR-007)
- **Decision:** Supersede ADR-007's pure vector SVG room with a reference-locked 2.5D production architecture driven directly by `references/master-reference.png` (`1024 × 576`, `16:9`): preserve static photographic environment pixels directly in a cleaned base artwork plate, extract only genuinely interactive/occluding objects (`sticky-note`, `floppy-disk`, optional `handset`/`cord`), overlay controlled CSS lighting layers, and align live semantic HTML + Buddy pixel SVG inside the exact CRT glass aperture (`x: 376, y: 136, w: 298, h: 221`).
- **Reason:** Preserves cinematic photorealistic lighting, material grain, and Evergreen world craft faithfully without flat vector substitution or heavy 3D engines, while preserving Stage 0's vanilla static architecture and accessibility guarantees.

## ADR-012: Stage 1B Targeted Harmonic CRT Cleanup, Lossless VP8L WebP Export & Telephone Option 2 Lock
- **Decision:**
  1. Clean only the luminous embedded CRT face, sparkle strokes, text, cursor, and phosphor bloom collar strictly inside a targeted rounded mask (`references/analysis/crt-edit-mask.png`, `45,464` px = `7.71%`) using 2D Laplace harmonic illumination relaxation + measured real untouched CRT row-scanline & 8px-column-grid signatures + empirically matched non-repeating micro-grain—guaranteeing `0` changed pixels (`max RGB diff = 0`) everywhere outside the mask (including curved CRT bezel, upper-right warm reflection, sticky note, and all surrounding room props).
  2. Export `site/assets/artwork/room-base.webp` via Chromium Edge headless Canvas (`toDataURL('image/webp', 1.0)` using existing `@playwright/test`, zero extra dependencies), verified as bit-exact lossless `VP8L` inside `VP8X` (`619,602` bytes, `0` decoded pixel delta vs `references/analysis/room-base-clean.png`).
  3. Lock project owner's **Option 2** decision for Telephone/Modem: preserve the original vintage desktop telephone (`obj-20`), handset (`obj-21`), and coiled cord (`obj-22`) untouched in the resting master scene without adding a separate external modem box; defer the small fictional telephone-line connection inspection / close-up interaction to future Stage 1G / Stage 4.
- **Reason:** Achieves literal bit-for-bit preservation of the approved master artwork outside the CRT screen while cutting runtime asset weight by ~40.5% (`1,041,757` B PNG -> `619,602` B lossless WebP) with zero lossy artifacts, zero tiling seams, and zero new toolchain dependencies.

## ADR-013: Stage 1C Shared-Stage Curved SVG Clipping, Clip-Preserved Sticky Note & Masked 5-State Power LED
- **Decision:**
  1. Lock the physical room base plate (`room-base.webp`) and all CRT display/LED/button layers inside a single `16:9` container (`.crt-stage`, `width: min(100vw, calc(100vh * 16 / 9)); aspect-ratio: 16 / 9`), using normalized percentage bounds and an `objectBoundingBox` SVG `<clipPath id="crt-glass-clip">` traced directly from `room-base-clean.png` at 3×/6× zoom (`x: 378..670, y: 137..354`).
  2. Keep the yellow sticky note (`obj-14`) 100% directly inside `room-base.webp` rather than extracting a duplicate `sticky-note.webp`, because the curved SVG `<clipPath>` tucks strictly behind the sticky note's left paper edge (`(655,146)->(658,172)`) and preserves original paper grain, ink doodle, and cast shadow with zero edge fringe or double shadows.
  3. Rely on Stage 1B's preserved glass texture and warm upper-right reflection as the primary glass material (no separate `crt-reflection.png` asset); restrict the subtle CSS `.crt-glass-overlay` (soft inner vignette + faint scanlines) strictly to `[data-crt-active="true"]` so the empty screen renders bit-identically (`0` changed pixels vs `room-base-clean.png`).
  4. Implement 5 reusable power LED states (`normal`, `standby`, `off`, `error`, `restored`) in `site/assets/css/crt.css`, where `normal` stays `opacity: 0` and `off`/`standby`/`error` fully mask the original green spill (`656..690 × 383..394`) with sampled bezel-matched warm plastic (`#7F4611`–`#824812`) before rendering the recessed bar (`666..682 × 387..391`).
  5. Map only the center physical pushbutton (`Button 2`, `665..678 × 396..406`) as a real semantic `<button>` with invisible resting state, high-contrast `:focus-visible` ring, and forgiving pointer hit area, keeping `Button 1` (`655..664`) and `Button 3` (`679..691`) purely decorative (with a `>= 44×44px` touch alternative deferred to Stage 1M mobile UI).
- **Reason:** Eliminates raster duplication, fringing, and multi-resolution coordinate drift (`0.000000` normalized drift across `1024×576` through `1920×1080`, `0` changed pixels in resting mode) while keeping Stage 1C lightweight, vanilla CSS/HTML/SVG, and directly reusable in Stage 1K–1L.

## ADR-014: Stage 1D Coffee Mug & Evergreen Branding Kept as Preserved Static Pixels
- **Decision:** The coffee mug (`obj-18`) and its Evergreen logo (`obj-19`) stay inside `room-base.webp` as static environmental pixels. No `coffee-cup.webp`, transparent extraction, background patch, hotspot, Easter egg, keyboard tab stop, steam or animation. The four Evergreen branding instances (banner `obj-02`, CRT chin `obj-33`, mug `obj-19`, manual `obj-29`) are likewise preserved master pixels and are not redrawn.
- **Reason:** Decoded RGB audit shows `0` changed pixels in every region, so the approved artwork already gives full fidelity. Extraction would add seams and file weight for no gameplay benefit, and a decorative tab stop would hurt keyboard users. Mug movement, if ever needed, requires a separate approved production task.

## ADR-015: Stage 1E Flip Clock Permanently Frozen at PM 4:04; Clock & Base Kept as Preserved Pixels
- **Decision:** The flip clock (`obj-15`) and base unit (`obj-16`) stay inside `room-base.webp` as static pixels. The clock is permanently frozen at `PM 4:04` and is never synced to the visitor's time; no countdown, flip animation, ticking, random digits, extra flashing or hotspot. `REASON.TXT` local timestamps (`docs/STORY.md`) remain a separate system.
- **Reason:** The frozen `4:04` is environmental storytelling for Buddy's forgotten corner of the internet and the 404 itself. Decoded RGB audit shows `0` changed pixels, so the original artwork already gives full fidelity with no runtime cost.

## ADR-016: Stage 1F Single Polygon Button Hotspot for the Keyboard, Dev-Harness Only
- **Decision:** The keyboard stays inside `room-base.webp`. One native `<button>` ("Open Buddy's terminal") wraps an SVG polygon traced in master pixels (`292,434 746,433 795,503 795,527 263,530 262,505`); the polygon is the only hit area and the only focus ring. The button box uses the `obj-17` normalized bounds inside `.crt-stage`, so it shares the room/CRT transform. Activation re-dispatches `buddy:terminal-requested` (`detail: { hotspot, input }`) via `site/assets/js/room-hotspots.js`. It is used only in `tests/fixtures/stage1f-keyboard-harness.html` until the Stage 4 terminal exists; `site/404.html` is unchanged.
- **Reason:** A polygon follows the angled keyboard instead of a rectangle that would steal clicks from the manual and floppy corners. A native button gives Enter/Space/click/tap for free, and the shared `.room-hotspot` styles can be reused for the telephone and floppy. Shipping a button that does nothing would be a dead control, so production activation waits for the terminal.

## ADR-017: Stage 1G Telephone Hotspot on the Shared Hotspot Layer; Handset and Cord Not Separately Interactive
- **Decision:** Under approved Option 2 the telephone, handset and coiled cord stay inside `room-base.webp`. One `<button>` ("Inspect telephone connection") wraps a polygon traced over the body, handset and cord (`851,328 868,312 900,304 950,302 990,307 1023,318 1023,398 962,398 962,416 951,421 946,434 905,434 884,420 872,398 869,360 862,348 851,346`) and dispatches `buddy:connection-requested` through the existing `room-hotspots.js`. `obj-21`/`obj-22` are no longer separately interactive (no lift or unplug states). The Stage 4 inspection shows a separate fictional Evergreen network line rather than the handset cord. Stage 1C–1F statuses were reconciled to approved-by-project-owner based on the approvals stated at the start of each following stage.
- **Reason:** One control is simpler for keyboard and screen-reader users than three, and the polygon avoids stealing clicks from the mug handle and storage cases. Keeping the real handset cord out of the disconnect story avoids implying that unplugging a phone handset disconnects a computer. Reusing the Stage 1F layer added only four CSS custom properties and one modifier class.

## ADR-018: Stage 1H Floppy — Baked at Rest, Extracted Layer + Desk Patch Only While Lifted
- **Decision:** The resting room always shows the floppy baked into `room-base.webp`. `floppy.js` switches `.crt-stage[data-floppy-state]`; any non-resting state shows `desk-patch-floppy.webp` and `floppy-disk.webp` together at the anchor (atomic), then CSS lifts the disk 16 master px with a silhouette `drop-shadow`. Returning lands the disk and hides both layers. Timers settle states (no `transitionend` dependency); activations mid-motion are ignored; `release()` cancels a lift. Event `buddy:floppy-requested` goes through the existing `room-hotspots.js`. The floppy is extracted by a hand-traced polygon alpha (original pixels only) and the hidden desk is a documented harmonic + real-woodgrain reconstruction.
- **Reason:** Keeping the baked floppy at rest guarantees pixel-identical resting fidelity regardless of how good the hidden-wood approximation is, and the patch is only seen in a small strip under a lifted disk. No animation library, no new dispatcher, and the backup game/story (1,440 KB rules, endings, `REASON.TXT`) are untouched.

## ADR-019: Stage 1I Lighting as CSS Grades on the Photograph; Story Mood Outranks the Lamp
- **Decision:** Lighting is a set of colour-grade presets on `.crt-stage[data-lighting]`: one CSS `filter` shared by the room image and the movable-object layer, plus per-mood multiply/screen overlays (two z-16 layers carrying the blend mode, because z-indexed layers are isolated groups). Live CRT content is raised to z-17 so it is never graded; LED, controls and focus rings stay above. `warm` has every grade inactive. `initRoomLighting` keeps two inputs: story `mood` and visitor `lamp`. A non-warm mood always wins; the lamp acts only in warm (off ⇒ dim) and is remembered. Visitor toggles are rate-limited to one per 500 ms with 650 ms fades, and fades are enabled only after load.
- **Reason:** It keeps the approved photograph as the only light source of truth (no fake relighting assets), costs no runtime frames when idle, guarantees pixel-identical warm, and prevents a visitor's lamp click from silently undoing a story beat. The rate limit and fades keep lighting changes well below photosensitive flash rates.

## ADR-020: Stage 1J Static Environment Closed as Preserved Pixels; One Room Description
- **Decision:** Every remaining static object stays as original pixels in the lossless `room-base.webp`: no extraction, hotspots, animation, object-specific filters, sharpening or re-export. They take the shared Stage 1I grade through `.crt-room-base`. For assistive technology the room gets one concise description ("An old computer rests on a wooden desk beneath a warm lamp. A November 1995 calendar hangs on the wall, and a flip clock is frozen at 4:04 PM. A telephone, keyboard and a floppy disk labelled Buddy v0.1 surround the monitor.") instead of per-object tab stops.
- **Reason:** A decoded audit shows `0` changed pixels in all 17 static regions and the full warm frame, so further production would only risk the approved image. One description gives screen-reader users the story details (1995 calendar, frozen 4:04 clock, Buddy v0.1 disk) without burying the real controls among decorative stops.

## ADR-021: Stage 1K Buddy — Traced Pixel-Rect Face, One Token-Guarded Controller, Adapter for the Old Page
- **Decision:** Buddy's face is built by `buddy-face.js` from integer rects traced off the master (one shared head; eight expressions vary eyes, mouth, brows, sparkles and a few displaced segments for `corrupted`). `initBuddy` is the single controller: one expression state, a generation token bumped by every explicit command, all timers in one Set, duplicate init returning the same instance, and reduced-motion and hidden-tab handling. Dialogue presentation lives in `buddy-dialogue.js` (textContent, replace/complete/cancel, one polite announcement per completed line). The pre-1A production page keeps working through `createBuddyController`, now a thin adapter over `initBuddy`.
- **Reason:** Tracing keeps Buddy's identity exact (no generic icon). The token plus timer-set pattern fixes the wake race at the root (stale callbacks cannot write) instead of tuning delays, and the adapter avoids touching `404.html` before Stage 1L while still removing the flaky behaviour from production.

## ADR-022: Stage 1L Production Assembly — Twin Stages, Readout Below, Progressive Enhancement
- **Decision:** `site/404.html` is a grid: the photographic `.crt-stage` (room, curved CRT with Buddy's live display and the `h1`, floppy layers, lighting, LED) fills the top cell as the largest undistorted 16:9 box; a compact recovery readout (Buddy's approved opening line, `PATH>` with the real path and suggestion, Return home, Stay and talk, and a static `DIR>` directory) sits below; a second, identically sized `.crt-stage--controls` in the same grid cell, placed after the readout in DOM order, carries the CRT power button and the hotspots. The lamp and monitor are live; the keyboard, telephone and floppy hotspots are present but `hidden`, and `room-hotspots.js` ignores hidden buttons. `initRoomLighting` and `initFloppy` gained an optional `eventRoot`. Without JS, the page still shows the 404, a static Buddy face (generated from the same geometry), Home and the directory. The old code-first room (its SVG props and `createBuddyController` adapter) is removed.
- **Reason:** Reserving a strip below keeps the room undistorted and uncovered while the real 404 recovery stays readable and immediate. The twin stage makes Home the second Tab stop (after the skip link) without breaking the shared coordinate system. Hidden-and-inert deferred hotspots keep their geometry and contracts without exposing controls that do nothing.

## ADR-023: Stage 1M Mobile Camera — One Crop for Every Layer; Dialogue in the Readout
- **Decision:** Narrow, portrait and short-landscape screens see a close-up "camera" of the same room: the `.scene` is a window with `aspect-ratio 416/416`, and both stages are sized `100cqw × 1024/416` and offset by `-316`/`-84` master px. All layers keep their master percentages, so nothing is repositioned independently. The CRT keeps Buddy and a readable `h1`/prompt; longer conversation lines are shown whole in the readout caption (it replaces the greeting) while the CRT keeps the headline. The physical lamp/power hotspots are `display:none` in this layout and replaced by visible `.room-control` buttons that reuse the same event (`buddy:lamp-requested` via `room-hotspots.js`) and the same `setMonitor`; `initRoomLighting` accepts several lamp buttons to keep `aria-pressed` in sync. Terminal, telephone and floppy room controls exist hidden and inert.
- **Reason:** A close-up keeps the photographic identity and makes Buddy and the 404 readable without a second asset or a CSS transform that could drift from the hotspots. One focusable control per function per layout avoids invisible or duplicate tab stops.
- **Dialogue correction (approved in the Stage 1M instructions):** intro beat 2 in `site/assets/js/main.js` referred to a modem that the approved artwork does not show (Option 2). Only that hardware reference changed; `docs/STORY.md` does not contain this line and is unchanged.
  - Before: "Everything down here still works the honest way. That 3.5-inch drive, the desk lamp, the 28.8k modem—all of it remembers what the web used to feel like."
  - After: "Everything down here still works the honest way. That 3.5-inch drive, the desk lamp, the old telephone line—all of it remembers what the web used to feel like."

## ADR-024: Stage 1M.1 Desktop Cover Camera with a Protected Band (supersedes the desktop contain framing of ADR-022)
- **Decision:** On desktop the stage is no longer contained. A single scale `--s = min(max(W/1024, H/576), H/434, W/721)` makes the room cover the scene, while the caps guarantee the essential band — master x 262–983, y 98–532 (keyboard to lamp, monitor top to keyboard/floppy) — always stays in shot. The crop is centred on (622, 315) and clamped so the stage never leaves a gap unless a cap applies. Then, the room is centred and a darkened, blurred cover of the same `room-base.webp` fills the sides. Both stages use the same formula, so every layer keeps its master geometry. The readout stays in flow below and blends in through a 28 px gradient.
- **Reason:** The owner's 1917×918 laptop showed 235 px black bars per side, because a contain-fit 16:9 room inside a viewport shortened by the readout can never reach full width on typical laptop shapes. Cover framing with a protected band fills ordinary desktop windows edge to edge without distortion, and never sacrifices the CRT, keyboard, floppy, telephone or lamp controls. The blurred extension is reserved for unusual aspect ratios.

## ADR-025 — Stage 1N recovery and controller acceptance

- **Decision.** Give the verified suggestion precedence over the greeting on mobile and keep the existing desktop readout sizing. Show explicit 404 context in the readout when the monitor is in standby. Keep the live region mounted and announce each completed line atomically. Settle a pending wake to its requested expression when reduced motion becomes active.
- **Reason.** The original suggestion was below the fold at 320×568. Standby hid the visual explanation, the empty mobile caption had `display: none`, and enabling reduced motion substituted neutral for the wake target. The audit reproduced all four issues against production.
- **Stage boundary.** Story state will live outside the character, lighting and physical-object controllers. Explicit owner freeze sign-off remains the decision gate (archived Stage 1 audit superseded by [Stage 5 final audit](STAGE5-FINAL-AUDIT.md)).

## ADR-026 — Stage 1O uses one terminal across display modes

- **Decision.** Move one native recovery panel between the curved CRT and its static safety mount. Keep the visible dialogue line relocatable and the atomic live region stationary.
- **Reason.** The former exterior greeting and navigation competed with the CRT and could show an outdated line. Direct phosphor controls make the screen the primary interface. The shared panel keeps focus, routes and dialogue consistent across sizes and power changes.
- **Physical fit.** A compact 30 px default desktop standby dock keeps the power button at the same coordinates. The clipped room and glass use non-scrolling boundaries so keyboard focus cannot shift the visual layers. Mobile retains the close-up and uses 44 px native touch targets.
- **Integration.** Stage 2 can give the existing display mount a story-owned mode and render new content without editing the photograph or changing the hardware event contracts.

## ADR-027 — Stage 1O.1 character-first hierarchy

- **Decision.** Enlarge the desktop face, shorten the opening to a welcome-sized 404 presentation with one genuine suggestion, and disclose the requested address and directory in the shared recovery panel.
- **Reason.** Keeping the path and full directory beside the conversation choices made the first impression read like a sitemap. Each presentation gives Buddy and the immediate decision its own space.
- **Recovery.** Readable view, native details and the static fallback preserve the real links. The single live region, hardware events and story mount remain in place.

## ADR-028 — Stage 2 story is one table-driven controller over the existing CRT

- **Decision.** `story.js` owns scene, beat and the dialogue script. One talk button carries every Buddy choice. Evergreen appears as a sterile card inside the same recovery panel, plus a decorative light screen in the glass. The trace completes 20 s after arrival, and only a visitor who stayed through the conversation reaches it. No reading timer advances a scene; the only automatic step is the interruption of Buddy's cut-off line.
- **Reason.** Reusing the Stage 1O panel keeps Home, Readable view, standby and mobile placement working without a second interface. A single choice button keeps focus predictable and makes rapid input complete lines instead of skipping scenes. The 500 ms dark/light hold keeps the large glass below three luminance flips per second.
- **Not done.** No storage, endings, floppy game, `REASON.TXT` or audio. The pre-arrival intervention timestamp is computed but never shown.

## ADR-029 — Stage 3 keeps one story controller; rules live in a pure module

- **Decision.** The rescue, REASON.TXT and endings are new scenes in `story.js`. Capacity, ending resolution and the outcome record live in DOM-free `backup.js`, tested over all 64 file combinations. Outcomes B–D are committed and stored at WRITE BACKUP; Ending A is stored only for a plain activation of a real link during the attack. Ending A has no in-page scene: navigation is never delayed, and the farewell appears on the next missing URL.
- **Reason.** One controller keeps focus, standby, resizing and Readable view working for every new screen. Storing at the commit means a closed tab after a confirmed backup keeps the visitor's choice, while reloads and abandoned sessions store nothing. Showing Ending A afterwards respects "no confirmation trap" from Stage 2.
- **Trace time.** REASON.TXT and the Evergreen log now show the moment the trace actually completed (recorded when the disturbance fires), not a fixed arrival + 20 s.

## ADR-030 — Stage 4: synthesized sound, one optional panel, defrag deferred

- **Decision.** Sound is synthesized at runtime with Web Audio (no files, no dependency) behind one Buddy Sound Card that starts off on every load. The terminal and the line inspection share one optional panel slot that pauses the story the same way standby does. Tamil and Hindi translate only recovery essentials and use the panel below the glass. The defragmentation mini-game is **not** implemented.
- **Reason.** Synthesis keeps the build tiny and fully original. Reusing the standby pause means no story timer can fire behind an open panel. The panel below the glass avoids clipping longer Tamil/Hindi words inside the curved CRT. With the core story, persistence and three optional features verified, a sixth interactive system would add risk on submission day without helping a lost visitor.
- **Stage 3 follow-up.** A refresh after WRITE BACKUP previously lost the unread REASON.TXT. Records now keep its three times and a `revealed` flag, and the next visit offers it before replay.

## ADR-031 — The Director’s Cut uses the existing 404 state machine

The owner approved a three-beat introduction, one fictional Evergreen recovery screen and a three-part rescue. The existing story controller applies the authoritative [screenplay](FINAL-SCREENPLAY.md) through explicit screen IDs. The optional telephone and memory repair lead to the same floppy selection. This supersedes the deferred memory puzzle and separate telephone panel in ADR-030. The frozen inventory, saved-outcome schema and four endings carry forward. Stage 5 has a separate approval gate.

## ADR-032 — Stage 5.1–5.4 Refinements & Vercel Static Migration

- **Title & branding (Stage 5.1).** Updated the CRT opening heading to `404: NOT FOUND` and the HTML document title to `404 – Not Found` while keeping Screen 10 dialogue (`"Don't save me."`) intact.
- **Multilingual visual parity (Stage 5.2).** Removed the desktop glass exclusion for Tamil and Hindi so all three languages render inside the exact same CRT and room geometry, added complete localization with self-hosted SIL OFL 1.1 `Noto Sans Tamil` and `Noto Sans Devanagari` subsets, and kept Readable view independent.
- **Hybrid hardware audio (Stage 5.3).** Upgraded `audio.js` into a single hybrid `AudioContext` controller pairing 18 self-hosted CC0 1.0 recorded mechanical samples (`77.1 KiB`, lazy-loaded only after opt-in) with original Web Audio synthesis (`SOUND-DESIGN.md`).
- **Mobile interface polish (Stage 5.4).** Consolidated secondary mobile controls into a compact single-row monochrome hardware toolbar (`Lamp`, `Monitor`, `Terminal`, `Settings`) plus a collapsible in-flow Settings panel without changing desktop geometry.
- **Vercel static hosting migration.** Replaced `netlify.toml` with root `vercel.json` (`"framework": null`, `"buildCommand": ""`, `"installCommand": ""`, `"outputDirectory": "site"`, plus migrated `X-Content-Type-Options` and `Referrer-Policy` headers). Relies on Vercel's native `404.html` static handling without any wildcard `200` rewrite; documents Vercel's reserved `/api/*` behavior.

## ADR-033 — Final Simplification: Buddy-Only Website

- **Decision.** Removed the separate Evergreen corporate pages (`site/about/`, `site/pricing/`, `site/contact/`, `site/assets/css/host.css`) and replaced `site/index.html` with Buddy's connected home state (`data-page-mode="home"`, `CONNECTION: OK`, `HTTP 200`) reusing the exact 1995 room, CRT, Buddy face, audio, localization, and mobile toolbar architecture.
- **Recovery & narrative parity.** `Return home` on `404.html` leads to `/` (`HTTP 200`), restoring Buddy's normal opening state without a redirect loop while exposing `Replay story` whenever a saved outcome exists. `VALID_ROUTES` contains only `/` so deleted routes are never suggested; `story.js` preserves Evergreen's fictional `$49/month FREE PLAN` joke on pricing-like missing paths (`/pricng`, `/pricing`) without presenting deleted routes as real destinations.
