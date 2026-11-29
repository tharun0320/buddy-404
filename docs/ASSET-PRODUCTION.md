# ASSET-PRODUCTION.md — Gated Asset Production Sequence (Stages 1A–1N)

**Production Architecture:** High-fidelity 2.5D raster-plate + pixel-aligned live HTML/SVG CRT & controlled lighting overlays (vanilla HTML5, CSS3, ES Modules; zero 3D engine or framework overhead).

> **Efficiency Principle:** Static environmental objects (`obj-01`–`obj-06`, `obj-11`, `obj-16`, `obj-19`, `obj-25`, `obj-28`–`obj-35`) are preserved directly from `references/master-reference.png` in the base plate rather than redundantly extracted or redrawn. Every stage requires explicit human approval before starting the next.

---

## Stage 1A — Reference Analysis & Asset Specification *(Approved — Baseline `f3530f0`)*
- **Scope:** Lock `references/master-reference.png` & untouched original upload, measure all 35 objects, sample reference hex colors, generate `references/analysis/master-annotated.png`, write `references/asset-manifest.json` and production docs.
- **Inputs:** User-supplied master reference image.
- **Tools:** PowerShell `.NET System.Drawing`, Python 3, Playwright baseline check.
- **Deliverables:** `references/master-reference.png`, `references/master-reference-source.jpg`, `references/analysis/master-annotated.png`, `references/asset-manifest.json`, `docs/VISUAL-LOCK.md`, `docs/ASSET-INVENTORY.md`, `docs/ASSET-PRODUCTION.md`, `docs/VISUAL-ACCEPTANCE.md`.
- **Verification:** SHA-256 lock verified; annotated bounds visually inspected; baseline tests documented; approved by project owner.
- **Rollback:** `git revert` Stage 1A commit (no live site files modified).

## Stage 1B — Exact Master Artwork Preservation & Clean CRT Glass *(Approved — Baseline `8654933`)*
- **Scope:** Prepare the desktop room base plate (`references/analysis/room-base-clean.png` lossless archive + `site/assets/artwork/room-base.webp` lossless production asset) from `references/master-reference.png` with **only the luminous CRT screen content (`obj-09` & `obj-10` + green phosphor bloom collar) cleanly removed** inside a targeted rounded editing mask (`references/analysis/crt-edit-mask.png`, `45,464` pixels = `7.71%`), preserving **100% of pixels outside the mask bit-for-bit identical (`changed = 0`, `max RGB diff = 0`)**.
- **Inputs:** `references/master-reference.png` (`SHA-256: CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`), `references/asset-manifest.json`.
- **Tools:** Local Python 3 (`py -3`) 2D Laplace harmonic relaxation + phase-aligned CRT scanline/8px-grid/micro-grain synthesizer, Windows `.NET System.Drawing` pixel decode/verification, and Chromium Edge headless Canvas (`toDataURL('image/webp', 1.0)` via existing `@playwright/test`) producing verified bit-exact lossless WebP (`VP8X` + `ICCP` + `VP8L`). Zero new npm or Python dependencies installed.
- **Method:** **A** (100% bit-identical preserved outer room, bezel, upper-right warm reflection, and sticky note) + **C** (reconstructed dark CRT phosphor glass strictly inside `crt-edit-mask.png`).
- **Deliverables:**
  - `references/analysis/room-base-clean.png` (`1,041,757` bytes, lossless PNG archive)
  - `site/assets/artwork/room-base.webp` (`619,602` bytes, verified bit-exact lossless `VP8L` WebP, `0` changed pixels vs `room-base-clean.png`)
  - `references/analysis/crt-edit-mask.png`, `crt-before-after.png`, `room-before-after.png`, `room-difference.png`, `crt-sticky-zoom.png`
- **Verification:** Programmatic audit confirmed `0` changed pixels outside mask (`max RGB diff = 0`), `0` changed pixels on sticky note (`651..722, 116..184`), `0` changed pixels on outer casing, `0` residual CRT green bloom pixels (`G - R >= 14`) outside mask, `0` decoded WebP-vs-PNG delta across all `589,824` pixels, and multi-zoom (`100%`, `200%`, `400%`, `3×`-gain, `1920×1080`, `1440×810`) visual inspection passed; approved by project owner.
- **Rollback:** Revert Stage 1B commit (zero changes made to `site/404.html`, CSS, JS, host pages, or tests).

## Stage 1C — Physical CRT Display, Glass Curvature & Occlusion Layers *(Completed — Awaiting Visual Approval)*
- **Scope:** Prepare the reusable physical CRT display assembly on top of lossless `site/assets/artwork/room-base.webp` in the locked `1024 × 576` (`16:9`) coordinate system: exact curved SVG `<clipPath>` viewport following all four glass curves and tucking behind the sticky note edge, active-only subtle glass overlay, 5-state masked power LED (`normal`, `standby`, `off`, `error`, `restored`), aligned semantic physical power button (Button 2 interactive; Buttons 1 & 3 decorative), and isolated development-only verification harness outside `site/`.
- **Inputs:** `site/assets/artwork/room-base.webp`, `references/analysis/room-base-clean.png`, `references/master-reference.png`, `references/asset-manifest.json`.
- **Method:** **A** (preserved sticky note, curved bezel, warm reflection, and physical buttons directly inside `room-base.webp` — no redundant `sticky-note.webp` or `crt-reflection.png` raster layers created) + **D** (curved SVG `objectBoundingBox` clipPath + semantic HTML viewport & power button) + **E** (reusable CSS 5-state LED & active-only subtle glass vignette/scanlines).
- **Deliverables:**
  - `site/assets/css/crt.css` (reusable shared-stage CRT, occlusion, LED & hardware-button styles)
  - `tests/fixtures/stage1c-crt-harness.html` (dev-only verification harness outside `site/`)
  - 8 verification plates in `references/analysis/stage1c/` (`crt-aperture-annotated.png`, `crt-empty-assembly.png`, `crt-green-test-content.png`, `crt-sticky-occlusion-closeup.png`, `crt-power-led-comparison.png`, `desktop-alignment-matrix.png`, `master-side-by-side.png`, `static-region-difference.png`).
- **Verification:** Browser pixel audit at `1024 × 576` empty mode vs `room-base-clean.png`: `0` changed pixels (`max RGB diff = 0`, `MAE = 0`). Zero normalized coordinate drift across `1024×576`, `1280×720`, `1440×810`, `1440×900` (letterboxed `16:9`), and `1920×1080`. Sticky-note 400% full-bleed flood test verified zero bleed. Power LED `off`/`standby`/`error` fully mask green spill; `Tab`+`Enter` focus and `prefers-reduced-motion: reduce` (`0s` transitions) verified.
- **Rollback:** Revert Stage 1C commit (`site/404.html`, host pages, `routes.js`, `preview.py`, and existing tests untouched).

## Stage 1D — Coffee Cup & Evergreen Branding
- **Status:** Completed — approved by project owner (stated in the Stage 1E instructions).
- **Scope:** Verify and lock the cream ceramic mug (`obj-18`) and its integral Evergreen logo (`obj-19`) as preserved static environmental assets rendered directly from `room-base.webp`. No hotspot, Easter egg or keyboard tab stop (the mug is a static prop). *(Extract `coffee-cup.webp` + clean background patch ONLY under a separate approved task if gameplay ever needs mug movement.)*
- **Inputs:** `room-base.webp`, manifest `obj-18`/`obj-19`.
- **Method:** **A** (preserved master artwork).
- **Deliverables:** `references/analysis/stage1d/mug-branding-comparison.png`, `mug-branding-pixel-audit.json`, `stage1d-verify.mjs` (QA only, outside `site/`). No new artwork, raster, CSS or JS.
- **Acceptance:** Mug glaze, Evergreen pine logo, rim highlight, and cast shadow remain 100% faithful to master.
- **Dependencies:** Stage 1C approved.
- **Verification:** Decoded RGB comparison (Edge canvas, no colour conversion): mug region `12,430` px and all four Evergreen branding regions `0` changed px, `max RGB diff 0` across master, `room-base-clean.png`, `room-base.webp`, and the Stage 1C empty browser render.
- **Rollback:** Revert the Stage 1D commit (documentation and QA files only).

## Stage 1E — Flip Clock (`PM 4 04`)
- **Status:** Completed — approved by project owner (stated in the Stage 1F instructions).
- **Scope:** Verify and lock the burnt-orange flip clock (`obj-15`) and dark base unit (`obj-16`) as preserved static assets in `room-base.webp`. The clock stays permanently frozen at `PM 4:04` (storytelling; never synced to visitor time). No flap overlay, animation, ticking, hotspot, CSS or JS.
- **Inputs:** `references/master-reference.png`, manifest `obj-15`.
- **Method:** **A** (preserved master) only.
- **Deliverables:** `references/analysis/stage1e/flip-clock-base-comparison.png`, `flip-clock-base-pixel-audit.json`, `stage1e-verify.mjs` (QA only, outside `site/`).
- **Acceptance:** `PM 4 04` legibility, shell sheen, and shadow remain untouched.
- **Dependencies:** Stage 1D approved.
- **Verification:** Decoded RGB comparison: clock `17,204` px and base `28,884` px, `0` changed, `max RGB diff 0` across master, `room-base-clean.png`, `room-base.webp`, and the Stage 1C render.
- **Rollback:** Revert the Stage 1E commit (documentation and QA files only).

## Stage 1F — Vintage Keyboard & Physical Controls
- **Status:** Completed — approved by project owner (stated in the Stage 1G instructions).
- **Scope:** Preserve `obj-17` directly in `room-base.webp` and prepare one accessible hotspot for Stage 4's terminal, exercised only in a dev harness (not on the production 404 page).
- **Inputs:** `room-base.webp`, manifest `obj-17`.
- **Method:** **A** (preserved master) + semantic keyboard-accessible trigger.
- **Deliverables:** `site/assets/css/hotspots.css` (shared hotspot styles, reusable for telephone/floppy), `site/assets/js/room-hotspots.js` (re-dispatches `data-hotspot-event`), `tests/fixtures/stage1f-keyboard-harness.html`, `tests/stage1f.spec.js`, evidence in `references/analysis/stage1f/`.
- **Acceptance:** Zero warping, blurring, or synthetic replacement of keyboard keys.
- **Dependencies:** Stage 1E approved.
- **Verification:** Fresh unfocused `1024 × 576` harness render: keyboard region `54,000` px and full frame `589,824` px, `0` changed vs master / `room-base-clean.png`. Zero drift across 5 viewports. Pointer, touch, Tab, Enter, Space, power-button isolation and reduced motion covered by `tests/stage1f.spec.js`.
- **Rollback:** Revert the Stage 1F commit (new files only; no existing production file changed).

## Stage 1G — Telephone, Modem Equipment & Cables *(Option 2 Approved by Owner)*
- **Status:** Completed — reviewed and recommended for approval; project owner authorized proceeding to Stage 1H (stated in the Stage 1H instructions).
- **Scope:** Preserve the original beige desktop telephone (`obj-20`), cradled handset (`obj-21`), and coiled cord (`obj-22`) untouched inside `room-base.webp` (never add a separate visible dial-up modem box to the resting desk). Implement **approved Option 2** for future Stage 4 interaction: an accessible hotspot on the telephone opening a small fictional telephone-line connection inspection / close-up view without altering the resting master composition.
- **Inputs:** `references/master-reference.png`, `room-base.webp`, approved Option 2 rule in `docs/VISUAL-LOCK.md`.
- **Method:** **A** (preserved resting telephone/handset/cord in master) + focused Stage 4 close-up/inspection UI.
- **Deliverables:** `.room-hotspot--telephone` in `site/assets/css/hotspots.css` (dispatcher `room-hotspots.js` reused unchanged), telephone button in the shared harness `tests/fixtures/stage1f-keyboard-harness.html`, `tests/stage1g.spec.js`, evidence in `references/analysis/stage1g/`, and the Stage 4 specification below.
- **Acceptance:** Resting desk right side remains 100% faithful to `references/master-reference.png`; inspection close-up feels cohesive with the 1995 hardware world.
- **Dependencies:** Stage 1F approved.
- **Verification:** Fresh unfocused `1024 × 576` render with both hotspots: `obj-20`/`21`/`22` and the full frame `0` changed px vs master / `room-base-clean.png`. Zero drift across 5 viewports. Pointer, touch, Tab, Enter, Space, separation from mug/floppy/keyboard/cases/power button and reduced motion covered by `tests/stage1g.spec.js`.
- **Rollback:** Revert the Stage 1G commit.

### Stage 4 Connection Inspection — Implementation Specification
1. **Trigger:** listen on `document` for `buddy:connection-requested` (`detail.hotspot === "telephone"`). Then add the telephone button to the production page (and the Stage 1M mobile control, which dispatches the same event).
2. **Open:** show a small inspection view (native `<dialog>` opened with `showModal()`, labelled "Telephone line inspection"). Move focus to its heading or first control. Esc closes it.
3. **Reveal:** a close-up of a fictional 1995 **Evergreen network line**: a separate wall line labelled as the Evergreen carrier, drawn in the room's warm 1995 style. It must be visibly distinct from the handset coil cord in the room, and the copy must not suggest that unplugging a handset cord disconnects a computer.
4. **Disconnect:** one simple interaction on the fictional line (click or tap the plug) plus an always-visible `<button>` "Disconnect Evergreen line" for keyboard and touch users. Either path calls the same handler once.
5. **Acknowledge:** Buddy confirms in the CRT dialogue (aria-live polite), e.g. that Evergreen lost its carrier lock.
6. **Close:** the view closes (no motion under `prefers-reduced-motion`) and focus returns to the telephone button, or to the mobile control if that opened it.
7. **Fiction only:** no real network calls, no `navigator.onLine` / Service Worker / fetch manipulation; state lives in the game only. The resting desk in `room-base.webp` never changes and no modem is added.

## Stage 1H — Floppy Disk (`Buddy v0.1`) & Backup Assets
- **Status:** Completed — reviewed and recommended for approval; desk patch accepted for the brief lift; project owner authorized Stage 1I (Stage 1I instructions).
- **Scope:** Extract the angled black 3.5-inch `"Buddy v0.1"` floppy disk (`obj-26`, `obj-27`, `798,447,145,83`) with a clean alpha mask (`site/assets/objects/floppy-disk.webp`) AND prepare a clean wooden desk patch (`site/assets/artwork/desk-patch-floppy.webp`) underneath so Stage 3 can lift, highlight, or select the floppy without leaving a ghost duplicate on the wood!
- **Inputs:** `references/master-reference.png`, manifest `obj-26`/`obj-27`.
- **Method:** **B** (extracted raster) + **C** (documented desk woodgrain reconstruction patch).
- **Deliverables:** `site/assets/objects/floppy-disk.webp` (147×81, lossless VP8L + alpha, 13,262 B), `site/assets/artwork/desk-patch-floppy.webp` (158×101, lossless VP8L, 20,750 B), `site/assets/js/floppy.js`, floppy layers/hotspot in `site/assets/css/hotspots.css`, shared harness + `tests/stage1h.spec.js`, archives/masks/plates/scripts in `references/analysis/stage1h/`.
- **Extraction:** hand-traced silhouette `828.3,448.7 934.8,464.1 940.5,468.4 942,476 918,526 798,512` (5–6× zoom), anti-aliased canvas alpha; original pixels only, no redraw or upscaling.
- **Desk reconstruction:** hole = silhouette + 5 px + contact-shadow band (10,174 px inside 798,444 149×90), protected keyboard/mug/cord/cases excluded. Harmonic brightness fill × real woodgrain ratio from the wood band below (rows 535–550). Hidden-surface approximation: right half flatter (donor in foreground shadow), 32-row grain repeat.
- **States:** resting (original baked pixels) → lifting → selected → returning → resting via `.crt-stage[data-floppy-state]`; timer-settled, reduced-motion immediate. Lift 16 master px; silhouette drop-shadow down-left.
- **Acceptance:** Resting floppy aligns seamlessly over the desk patch; hover/focus lift looks physically natural with shadow separation; reconstructed wood patch documented as approximation.
- **Dependencies:** Stage 1G approved.
- **Verification:** Fresh 1024×576 renders: resting and returned-after-4-cycles `0 / 589,824` changed; lifted `0` changes outside the authorized box `784,424 170×124`; 5-viewport alignment zero drift. `tests/stage1h.spec.js` covers pointer, touch, Enter/Space, focus-without-selection, rapid activation, release cancellation, reduced motion, resize and adjacent hotspots.
- **Rollback:** Revert the Stage 1H commit (the resting room never depended on the new layers). Fallback if the patch is rejected: keep the static floppy and use only the hotspot event.

## Stage 1I — Desk Lamp, Lighting & Shadow Layers
- **Status:** Completed — reviewed and recommended for approval; five presets accepted; project owner authorized Stage 1J (Stage 1J instructions).
- **Scope:** Build lightweight **CSS blend-mode & radial gradient lighting overlays** (`site/assets/effects/` or pure CSS) aligned to the bronze lamp (`obj-23`, bulb `(906,126)` `obj-24`), CRT glow (`obj-08`), and power LED (`obj-12`) supporting `warm` (default matching master 1:1), `dim`, `sterile` (Stage 2), `morning` (Stage 3), and `silent` (Stage 3).
- **Inputs:** `room-base.webp`, manifest `lightingRegions`.
- **Method:** **E** (controlled lighting layers, zero replacement of the bronze lamp).
- **Deliverables:** `site/assets/css/lighting.css` (5 presets, filter + multiply/screen overlays), `site/assets/js/room-lighting.js` (`initRoomLighting`), lamp hotspot in `hotspots.css` + shared harness (`?controls=1`, `?crt=text`), `tests/stage1i.spec.js`, evidence in `references/analysis/stage1i/`. No raster assets.
- **Layering:** room (1) and floppy objects (15) share one filter; overlays at 16; live CRT content raised to 17 so it is never graded; LED 20, CRT button 25, hotspots/focus 30.
- **Lamp:** polygon `826,117 833,104 843,81 862,58 884,46 889,40 948,40 954,48 972,74 980,104 983,137 978,143 930,145 884,137 842,126 829,120`; story mood has priority over the lamp (lamp only acts while mood is warm); 500 ms toggle cooldown; 650 ms fades enabled after load.
- **Acceptance:** Default `warm` state alters master color/contrast by ~0%; `dim` and future mood presets read cleanly without breaking CRT text contrast.
- **Dependencies:** Stage 1H approved.
- **Verification:** warm and restored-warm `0 / 589,824` changed; all moods captured at 1024×576; CRT text ≥ 11.77:1 and lamp focus ring ≥ 9.17:1 in every mood; 5-viewport alignment with no letterbox leakage.
- **Rollback:** Remove `lighting.css`/`room-lighting.js` and the lamp hotspot (room renders as before).

## Stage 1J — Background Plant, Calendar, Manual & Environmental Details
- **Status:** Completed — reviewed and recommended for approval; static environment considered finished; project owner authorized Stage 1K (Stage 1K instructions).
- **Scope:** Verify all static environmental props (`obj-01`–`obj-06`, `obj-25`, `obj-28`–`obj-35`) remain razor-sharp and uncompressed-artifact-free inside `room-base.webp` (no artificial redrawing or distracting loop animations).
- **Inputs:** `room-base.webp`.
- **Method:** **A** (preserved master artwork).
- **Deliverables:** Audit only — `references/analysis/stage1j/environment-comparison-plate.png`, `environment-pixel-audit.json`, `stage1j-verify.mjs`. `room-base.webp` is already lossless VP8L, so no quality re-export was done (the earlier q88–92 plan is superseded).
- **Acceptance:** Calendar `1995 NOVEMBER` & circled `30`, manual title, and Evergreen banner text remain crisp and legible.
- **Dependencies:** Stage 1I approved.
- **Verification:** 17 static regions: `0` changed px master vs clean (outside the authorized CRT mask), clean vs WebP, and WebP vs a fresh warm render; full frame clean vs render `0 / 589,824`; dim grades every region consistently.
- **Rollback:** Not applicable (no runtime or artwork change).

## Stage 1K — Buddy's Live CRT Face & Programmable Display
- **Status:** Completed — visually reviewed and recommended for approval; character accepted for production; project owner authorized Stage 1L (Stage 1L instructions).
- **Scope:** Recreate Buddy's **exact reference pixel-art monitor-head silhouette** (`obj-09`: rounded pixel CRT box with 3 top-left sparkle strokes, vertical bar eyes, curved smile) as a crisp live SVG (`site/assets/character/buddy-face.svg` or inline SVG component) with all 8 reusable expression states (`asleep`, `waking`, `neutral`, `curious`, `happy`, `worried`, `corrupted`, `relieved`), paired with live phosphor terminal display (`obj-10`: `404: DON'T SAVE ME`, `> The page you're looking for isn't here. █`, requested pathname `[data-requested-path]`, conservative route suggestions `[data-suggestions]`, `Return home` `a[data-home-link]`, and `Stay and talk to Buddy` button).
- **Inputs:** `references/master-reference.png` (`obj-08`–`obj-10`), `routes.js`, `i18n.js`.
- **Method:** **D** (live semantic HTML + crisp SVG face + self-hosted phosphor fonts).
- **Deliverables:** `buddy-face.js` (traced face, 8 expressions), `buddy.js` (`initBuddy` + legacy adapter, race fixed), `buddy-dialogue.js`, `buddy-display.css`, harness `?buddy=1&controls=1`, `tests/stage1k.spec.js`, evidence in `references/analysis/stage1k/`. Production `404.html`/`main.js` unchanged (adapter).
- **Acceptance:** Opening screen matches the reference's green phosphor character, tone, and proportions while exposing immediate accessible 404 recovery and passing all Stage 0 contracts (including JS-disabled Home escape).
- **Dependencies:** Stage 1J approved.
- **Verification:** 50% overlay + lit-pixel alignment (99.4% within 1 px); room outside the live viewport and sticky-note paper `0` changed px; contrast ≥ 9.7:1; deterministic race tests + `--repeat-each=10` 150/150; full suite 86/86 with 2 workers.
- **Rollback:** Revert the Stage 1K commit.

## Stage 1L — Pixel-Aligned Desktop Assembly
- **Status:** Completed — reviewed and recommended for approval; project owner authorized Stage 1M (Stage 1M instructions).
- **Result:** `site/404.html` assembles every Stage 1B–1K layer in one `16:9` stage above a compact recovery readout; an identical control stage after the readout keeps Home first in focus order. See manifest `stage1lProductionAssembly`, `ADR-022`, QA §15.
- **Scope:** Assemble the locked `16:9` coordinate-synced desktop stage in `site/404.html` and `site/assets/css/buddy.css` using percentage coordinates directly derived from `references/asset-manifest.json` so `room-base.webp`, extracted objects (`sticky-note`, `floppy-disk`), lighting layers, and the live CRT viewport stay locked together across `1920×1080`, `1440×900`, and `1280×720`.
- **Inputs:** All Stage 1B–1K deliverables.
- **Method:** Percentage-mapped `aspect-ratio: 16 / 9` stage container + accessible bottom Evergreen directory slip.
- **Deliverables:** Assembled desktop `site/404.html` & `site/assets/css/buddy.css`.
- **Acceptance:** Zero drift between CRT screen, sticky note, floppy disk, and base plate across all desktop sizes; zero console/asset errors.
- **Dependencies:** Stage 1K approved.
- **Verification:** Automated Playwright checks + `1920×1080`, `1440×900`, `1280×720` screenshots.
- **Rollback:** Revert to pre-1L commit.

## Stage 1M — Responsive Mobile Composition (`390px` & `360px`)
- **Status:** Completed — awaiting human visual approval.
- **Result:** mobile camera = crop `316,84 416×416` of the master frame applied to both stages by one CSS formula (no separate artwork, no transform drift); readable CRT `h1`/prompt; compact operator readout with 44 px targets; visible Desk lamp / Monitor controls sharing the physical controllers; desktop readout readability bump. See manifest `stage1mMobileCamera`, `ADR-023`, QA §16.
- **Scope:** Craft an intentional portrait close-up crop centered on Buddy's CRT monitor (`obj-07`–`obj-14`) using the real master artwork as the physical frame (never falling back to flat cartoons), keeping Buddy's face, dialogue, requested path, route suggestions, and `>= 44px` recovery buttons fully legible with zero horizontal overflow at `390px` and `360px`, plus graceful no-JS fallback.
- **Inputs:** Stage 1L desktop assembly.
- **Method:** CSS responsive framing (`object-position` / zoomed CRT focal stage + clean touch-friendly controls).
- **Deliverables:** Responsive breakpoints in `site/assets/css/buddy.css`.
- **Acceptance:** Zero horizontal overflow, readable text (`>= 14px`), authentic master texture preserved, full keyboard & touch usability.
- **Dependencies:** Stage 1L approved.
- **Verification:** `390px` and `360px` Playwright tests + full-page mobile screenshots.
- **Rollback:** Revert mobile media queries.

## Stage 1N — Independent Visual Verification & Final Approval Gate
- **Scope:** Execute full visual diff & overlay verification against `references/master-reference.png` per [`docs/VISUAL-ACCEPTANCE.md`](VISUAL-ACCEPTANCE.md), run full Playwright test suite (`http.spec.js`, `routes.spec.js`, updated `stage1.spec.js`), retire obsolete code-first SVG files from `c79ddde`, update `CREDITS.md` / `QA-REPORT.md` / `HANDOFF.md`, and present for final human sign-off.
- **Dependencies:** Stage 1M approved.
- **Verification:** Side-by-side renders, 50% opacity overlay check, pixel-diff report on static regions, 100% passing test suite, human visual approval.
- **Rollback:** Retain prior clean commit if rejected.
