# ASSET-PRODUCTION.md — Gated Asset Production Sequence (Stages 1A–1N)

**Production Architecture:** High-fidelity 2.5D raster-plate + pixel-aligned live HTML/SVG CRT & controlled lighting overlays (vanilla HTML5, CSS3, ES Modules; zero 3D engine or framework overhead).

> **Efficiency Principle:** Static environmental objects (`obj-01`–`obj-06`, `obj-11`, `obj-16`, `obj-19`, `obj-25`, `obj-28`–`obj-35`) are preserved directly from `references/master-reference.png` in the base plate rather than redundantly extracted or redrawn. Every stage requires explicit human approval before starting the next.

---

## Stage 1A — Reference Analysis & Asset Specification *(Current Stage — Complete)*
- **Scope:** Lock `references/master-reference.png` & untouched original upload, measure all 35 objects, sample reference hex colors, generate `references/analysis/master-annotated.png`, write `references/asset-manifest.json` and production docs.
- **Inputs:** User-supplied master reference image.
- **Tools:** PowerShell `.NET System.Drawing`, Python 3, Playwright baseline check.
- **Deliverables:** `references/master-reference.png`, `references/master-reference-source.jpg`, `references/analysis/master-annotated.png`, `references/asset-manifest.json`, `docs/VISUAL-LOCK.md`, `docs/ASSET-INVENTORY.md`, `docs/ASSET-PRODUCTION.md`, `docs/VISUAL-ACCEPTANCE.md`.
- **Verification:** SHA-256 lock verified; annotated bounds visually inspected; baseline tests documented.
- **Rollback:** `git revert` Stage 1A commit (no live site files modified).

## Stage 1B — Desktop Master Artwork Plate & Empty CRT Screen
- **Scope:** Prepare web-optimized desktop base plate (`site/assets/artwork/room-base.webp` + PNG fallback if needed) from `references/master-reference.png` with **only the interior CRT screen content (`obj-09` & `obj-10` inside `x: 376..674, y: 136..357`) cleanly cleared** to matching dark curved phosphor glass (`#0C0D06`–`#0F1B09` + subtle grid/bezel vignette), preserving all outer room pixels untouched.
- **Inputs:** `references/master-reference.png`, `references/asset-manifest.json`.
- **Tools:** Local image-processing script (`System.Drawing` / Pillow / sharp / canvas — evaluate minimal local tool with zero bloat).
- **Method:** **A** (preserved outer pixels) + **C** (cleaned dark CRT glass interior).
- **Deliverables:** `site/assets/artwork/room-base.webp` (plus lossless archive source in `references/analysis/` if desired).
- **Acceptance:** Outer non-CRT pixels visually identical to master; CRT glass cleanly dark with preserved bezel curvature and upper-right specular reflection.
- **Dependencies:** Stage 1A approved.
- **Verification:** Side-by-side & pixel-difference check confirming non-CRT region delta ≈ 0.
- **Rollback:** Delete `site/assets/artwork/room-base.webp`.

## Stage 1C — CRT Casing, Curved Glass Overlay & Sticky Note Occlusion Layer
- **Scope:** Extract the sticky note (`obj-14`, `651,116,71,68`) with a clean alpha mask so it renders at `zIndex: 55` **above** the live CRT viewport (`zIndex: 45`), plus subtle curved CRT glass reflection/scanline overlay and aligned power LED (`obj-12`) & button hotspots (`obj-13`).
- **Inputs:** `references/master-reference.png`, `room-base.webp`.
- **Tools:** Precision alpha masking script + CSS `clip-path` / `border-radius` curvature matching `obj-08`.
- **Method:** **B** (extracted `sticky-note.webp`) + **E** (LED/glass sheen overlays).
- **Deliverables:** `site/assets/objects/sticky-note.webp`, `site/assets/effects/crt-reflection.png` (or pure CSS sheen).
- **Acceptance:** Sticky note edge aligns to 0–1px on the CRT top-right corner with zero haloing; live CRT box aligns cleanly inside `376,136,298,221`.
- **Dependencies:** Stage 1B approved.
- **Verification:** Transparent overlay over `master-reference.png`.
- **Rollback:** Revert Stage 1C files.

## Stage 1D — Coffee Cup & Evergreen Branding
- **Scope:** Preserve the cream ceramic mug (`obj-18`, `obj-19`) directly in `room-base.webp` (avoiding unnecessary extraction blur/seams) and add a non-intrusive accessible hotspot if inspectable. *(Extract `coffee-cup.webp` + clean background patch ONLY if human requests mug movement.)*
- **Inputs:** `room-base.webp`, manifest `obj-18`/`obj-19`.
- **Method:** **A** (preserved master artwork).
- **Deliverables:** Hotspot spec verified (zero redundant raster duplication).
- **Acceptance:** Mug glaze, Evergreen pine logo, rim highlight, and cast shadow remain 100% faithful to master.
- **Dependencies:** Stage 1C approved.
- **Verification:** Side-by-side crop comparison against master.
- **Rollback:** Remove hotspot config.

## Stage 1E — Flip Clock (`PM 4 04`)
- **Scope:** Preserve the burnt-orange flip clock (`obj-15`) and dark audio base (`obj-16`) directly in `room-base.webp` for resting `PM 4 04` fidelity; prepare an optional crisp CSS/raster flap overlay strictly matching the original typography if Stage 2–3 requires a subtle flip cue.
- **Inputs:** `references/master-reference.png`, manifest `obj-15`.
- **Method:** **A** (preserved master) + optional **D/E** flap overlay.
- **Deliverables:** Verified static alignment + optional `flip-digit` overlay spec.
- **Acceptance:** `PM 4 04` legibility, shell sheen, and shadow remain untouched.
- **Dependencies:** Stage 1D approved.
- **Verification:** Visual crop comparison.
- **Rollback:** Remove optional flap overlay.

## Stage 1F — Vintage Keyboard & Physical Controls
- **Scope:** Preserve `obj-17` directly in `room-base.webp` (maintaining exact sculpted keycaps, wear, and shadows) with an optional accessible focus/click hotspot for Stage 4's hidden terminal shortcut.
- **Inputs:** `room-base.webp`, manifest `obj-17`.
- **Method:** **A** (preserved master) + semantic keyboard-accessible trigger.
- **Deliverables:** Aligned keyboard interactive zone spec (zero visual distortion).
- **Acceptance:** Zero warping, blurring, or synthetic replacement of keyboard keys.
- **Dependencies:** Stage 1E approved.
- **Verification:** Overlay check & keyboard Tab check.
- **Rollback:** Revert hotspot markup.

## Stage 1G — Telephone, Modem Equipment & Cables
- **Scope:** Implement approved handling of `obj-20` (vintage telephone), `obj-21` (handset), and `obj-22` (coiled cord) following human decision on the **modem discrepancy** noted in `docs/ASSET-INVENTORY.md`. Extract `handset.webp` / `phone-cord.webp` + reconstructed cradle patch ONLY if direct handset-lift animation is approved; otherwise preserve statically in `room-base.webp` with an accessible hotspot.
- **Inputs:** `references/master-reference.png`, human approval on Option 1 vs Option 2.
- **Method:** **A** (if static/modal) or **B + C** (if extracted for Stage 4 lift/disconnect).
- **Deliverables:** Approved telephone/cord assets (if extracted) + documented reconstructed cradle region.
- **Acceptance:** Zero floating edges or mismatched shadow seams on the right desk.
- **Dependencies:** Stage 1F approved + human decision on modem/telephone representation.
- **Verification:** Overlay check in cradled & lifted states.
- **Rollback:** Restore preserved master region.

## Stage 1H — Floppy Disk (`Buddy v0.1`) & Backup Assets
- **Scope:** Extract the angled black 3.5-inch `"Buddy v0.1"` floppy disk (`obj-26`, `obj-27`, `798,447,145,83`) with a clean alpha mask (`site/assets/objects/floppy-disk.webp`) AND prepare a clean wooden desk patch (`site/assets/artwork/desk-patch-floppy.webp`) underneath so Stage 3 can lift, highlight, or select the floppy without leaving a ghost duplicate on the wood!
- **Inputs:** `references/master-reference.png`, manifest `obj-26`/`obj-27`.
- **Method:** **B** (extracted raster) + **C** (documented desk woodgrain reconstruction patch).
- **Deliverables:** `site/assets/objects/floppy-disk.webp`, `site/assets/artwork/desk-patch-floppy.webp`.
- **Acceptance:** Resting floppy aligns seamlessly over the desk patch; hover/focus lift looks physically natural with shadow separation; reconstructed wood patch documented as approximation.
- **Dependencies:** Stage 1G approved.
- **Verification:** Rest-state diff vs master + lifted-state visual inspection.
- **Rollback:** Revert to static master floppy region.

## Stage 1I — Desk Lamp, Lighting & Shadow Layers
- **Scope:** Build lightweight **CSS blend-mode & radial gradient lighting overlays** (`site/assets/effects/` or pure CSS) aligned to the bronze lamp (`obj-23`, bulb `(906,126)` `obj-24`), CRT glow (`obj-08`), and power LED (`obj-12`) supporting `warm` (default matching master 1:1), `dim`, `sterile` (Stage 2), `morning` (Stage 3), and `silent` (Stage 3).
- **Inputs:** `room-base.webp`, manifest `lightingRegions`.
- **Method:** **E** (controlled lighting layers, zero replacement of the bronze lamp).
- **Deliverables:** Parameterized lighting CSS classes & accessible lamp toggle hotspot.
- **Acceptance:** Default `warm` state alters master color/contrast by ~0%; `dim` and future mood presets read cleanly without breaking CRT text contrast.
- **Dependencies:** Stage 1H approved.
- **Verification:** Screenshot matrix of `warm` vs `dim` vs master.
- **Rollback:** Disable lighting overlay classes.

## Stage 1J — Background Plant, Calendar, Manual & Environmental Details
- **Scope:** Verify all static environmental props (`obj-01`–`obj-06`, `obj-25`, `obj-28`–`obj-35`) remain razor-sharp and uncompressed-artifact-free inside `room-base.webp` (no artificial redrawing or distracting loop animations).
- **Inputs:** `room-base.webp`.
- **Method:** **A** (preserved master artwork).
- **Deliverables:** Quality audit pass on WebP compression level (`q >= 88`–`92` lossless/near-lossless check for `November 1995` calendar, `Operator's Manual`, and banner text legibility).
- **Acceptance:** Calendar `1995 NOVEMBER` & circled `30`, manual title, and Evergreen banner text remain crisp and legible.
- **Dependencies:** Stage 1I approved.
- **Verification:** 100% zoom crop inspection vs `references/master-reference.png`.
- **Rollback:** Re-export `room-base.webp` at higher quality.

## Stage 1K — Buddy's Live CRT Face & Programmable Display
- **Scope:** Recreate Buddy's **exact reference pixel-art monitor-head silhouette** (`obj-09`: rounded pixel CRT box with 3 top-left sparkle strokes, vertical bar eyes, curved smile) as a crisp live SVG (`site/assets/character/buddy-face.svg` or inline SVG component) with all 8 reusable expression states (`asleep`, `waking`, `neutral`, `curious`, `happy`, `worried`, `corrupted`, `relieved`), paired with live phosphor terminal display (`obj-10`: `404: DON'T SAVE ME`, `> The page you're looking for isn't here. █`, requested pathname `[data-requested-path]`, conservative route suggestions `[data-suggestions]`, `Return home` `a[data-home-link]`, and `Stay and talk to Buddy` button).
- **Inputs:** `references/master-reference.png` (`obj-08`–`obj-10`), `routes.js`, `i18n.js`.
- **Method:** **D** (live semantic HTML + crisp SVG face + self-hosted phosphor fonts).
- **Deliverables:** Updated `site/assets/js/buddy.js`, live CRT display markup & styles.
- **Acceptance:** Opening screen matches the reference's green phosphor character, tone, and proportions while exposing immediate accessible 404 recovery and passing all Stage 0 contracts (including JS-disabled Home escape).
- **Dependencies:** Stage 1J approved.
- **Verification:** CRT crop overlay vs `master-reference.png` + Playwright expression/accessibility checks.
- **Rollback:** Revert Stage 1K edits.

## Stage 1L — Pixel-Aligned Desktop Assembly
- **Scope:** Assemble the locked `16:9` coordinate-synced desktop stage in `site/404.html` and `site/assets/css/buddy.css` using percentage coordinates directly derived from `references/asset-manifest.json` so `room-base.webp`, extracted objects (`sticky-note`, `floppy-disk`), lighting layers, and the live CRT viewport stay locked together across `1920×1080`, `1440×900`, and `1280×720`.
- **Inputs:** All Stage 1B–1K deliverables.
- **Method:** Percentage-mapped `aspect-ratio: 16 / 9` stage container + accessible bottom Evergreen directory slip.
- **Deliverables:** Assembled desktop `site/404.html` & `site/assets/css/buddy.css`.
- **Acceptance:** Zero drift between CRT screen, sticky note, floppy disk, and base plate across all desktop sizes; zero console/asset errors.
- **Dependencies:** Stage 1K approved.
- **Verification:** Automated Playwright checks + `1920×1080`, `1440×900`, `1280×720` screenshots.
- **Rollback:** Revert to pre-1L commit.

## Stage 1M — Responsive Mobile Composition (`390px` & `360px`)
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
