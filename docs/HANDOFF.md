# HANDOFF.md — Stage 1I -> Stage 1J

**Last Completed Stage:** Stage 1I — Original Desk Lamp, Cinematic Lighting & Shadow System *(Awaiting Human Visual Approval)*  
**Baseline:** Stage 1H `79b5afb4b30163c5685689e50464e903cbe7a7f1` (reviewed and recommended for approval; desk patch accepted; owner authorized Stage 1I)  
**Next Stage:** **Stage 1J — Background Plant, Calendar, Manual & Environmental Details**  
**Human Approval Required Before Starting Stage 1J:** **YES**

**Approval record (from the project conversation):**
- Stages 1C–1F: approved by the project owner.
- Stages 1G and 1H: reviewed and recommended for approval, with the next stage authorized each time.
- Stage 1I: not yet approved.

---

## 1. Stage 1I Result

- **Contract:** `.crt-stage[data-lighting="warm|dim|sterile|morning|silent"]`, plus `data-mood`, `data-lamp` and `data-lighting-ready`. **Warm is the default and is pixel-identical** to `room-base-clean.png` (0 / 589,824), including after cycling every mood, the lamp, the floppy and the CRT power states.
- **Method** ([`lighting.css`](../site/assets/css/lighting.css)): one CSS filter shared by `.crt-room-base` and `.room-objects-layer` (so the floppy, patch and shadow match the room), plus per-mood multiply (shade) and screen (glow) overlays in two z-16 layers that cross-fade.
  - Live CRT content is raised to z 17 and never graded.
  - The LED (20), CRT button (25) and hotspots with their focus rings (30) stay above the grade.
  - No raster assets, canvas or libraries.
- **Preset values:** `references/asset-manifest.json` → `stage1iLighting.presets`.
- **Controller** ([`room-lighting.js`](../site/assets/js/room-lighting.js)): `initRoomLighting(stage, { lampButton })` returns `{ setMood, setLampEnabled, toggleLamp, getState, reset, destroy }`.
  - Unknown moods throw `RangeError`.
  - A **story mood outranks the lamp**: the lamp only acts while the mood is warm (off ⇒ dim) and its preference is remembered. `reset()` ⇒ warm + lamp on.
  - Visitor toggles are limited to one per 500 ms, with 650 ms fades enabled after load. Reduced motion makes changes instant.
- **Lamp hotspot:** "Toggle desk lamp" (`aria-pressed`), polygon `826,117 833,104 843,81 862,58 884,46 889,40 948,40 954,48 972,74 980,104 983,137 978,143 930,145 884,137 842,126 829,120`.
  - Event `buddy:lamp-requested` `{ hotspot: "lamp", input }` via `room-hotspots.js`.
  - Dev harness only.
- **Harness:** `tests/fixtures/stage1f-keyboard-harness.html`, with `?controls=1` (moods, lamp, reset, CRT power, floppy, CRT text) and `?crt=text`.
- **Tests:** `tests/stage1i.spec.js` (10).
- **Evidence** (`references/analysis/stage1i/`):
  - Plates: `lighting-moods-plate.png`, `lighting-details-plate.png`, `lighting-alignment-matrix.png`.
  - Native screenshots: `lighting-warm-1024.png`, `lighting-restored-warm-1024.png`, `lighting-lamp-focused-1024.png`.
  - Data and script: `lighting-pixel-audit.json`, `stage1i-verify.mjs`.
- Details: `docs/QA-REPORT.md` section 12; `ADR-019`.

## 2. Must Be Preserved

- Locked artwork checksums (section 7.1 of the QA report) and the Stage 1H assets `floppy-disk.webp` `1210A9A0…` and `desk-patch-floppy.webp` `A69E83A5…`.
- ADR-013 to ADR-019. `site/404.html` has no hotspots, floppy layers or lighting until those features are integrated.
- `buddy.*`, `routes.js`, `room-hotspots.js`, `floppy.js`, host pages, `preview.py`, `netlify.toml` and existing tests.

## 3. Automated Tests

- Final full run: **76 passed, 1 failed, 0 skipped**. The failure is the known `runOpeningWake()` race (`tests/stage1.spec.js:38`), scheduled for Stage 1K.
- Two earlier full runs also had `page.goto` 30 s timeouts on the shared `preview.py` under heavy parallel load. These tests pass alone, and the Stage 1I tests were made lighter in response. See QA §12.7.

## 4. Known Limitations

- The presets are **colour grades**, not physical relighting. The baked bulb and reflections are scaled and tinted, not re-lit, and the sterile bulb still reads as a bright lamp.
- The four non-warm moods still need human visual approval.
- The shared `preview.py` can stall page loads under 6 parallel workers with many harness pages; this is out of scope here, and worth watching as the test count grows.
- **Mobile (Stage 1M):** keep lighting on `.crt-stage` and add a visible ≥44×44 px lamp control dispatching `buddy:lamp-requested`.
- The harness file name still says "keyboard".
- **Future accessibility requirement:** the room description must mention the clock frozen at `PM 4:04`.

## 5. Stage 1J Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: background plant, calendar, manual and environmental details.
- Any new object layers must sit inside `.room-objects-layer`, or receive `filter: var(--light-filter)`, so every mood grades them consistently. Keep new controls above z 16.
- **Await explicit human visual approval of Stage 1I before starting Stage 1J.**
