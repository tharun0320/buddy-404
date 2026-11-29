# HANDOFF.md — Stage 1F -> Stage 1G

**Last Completed Stage:** Stage 1F — Vintage Keyboard Preservation & Physical Interaction Layer *(Awaiting Human Visual Approval)*  
**Approved Baseline:** Stage 1E `c855f836c31b9a09a5589d6cf577296ad0a1d1e1` (approved)  
**Next Stage:** **Stage 1G — Telephone, Modem Equipment & Cables (Option 2)**  
**Human Approval Required Before Starting Stage 1G:** **YES**

---

## 1. Stage 1F Result

- The keyboard (`obj-17-keyboard`, `258,433 540×100`, zIndex `60`) stays physically inside `room-base.webp`. It was not extracted or redrawn.
- **Reusable hotspot layer (not yet on any public page):**
  - [`site/assets/css/hotspots.css`](../site/assets/css/hotspots.css) — `.room-hotspots-layer`, `.room-hotspot`, `.room-hotspot__shape`. The button box is a positioning frame only; an SVG polygon in master pixels is the hit area and the focus ring. Nothing paints at rest.
  - [`site/assets/js/room-hotspots.js`](../site/assets/js/room-hotspots.js) — `initRoomHotspots(root)` re-dispatches any `[data-hotspot-event]` button click as that custom event.
- **Keyboard geometry:** box `25.1953125%, 75.1736111%, 52.734375%, 17.3611111%` inside `.crt-stage`; polygon `292,434 746,433 795,503 795,527 263,530 262,505`.
- **Future terminal event contract:** `buddy:terminal-requested`, dispatched on the hotspot button, `bubbles: true`, `detail: { hotspot: "keyboard", input: "pointer" | "keyboard" }`. Inputs: click, tap, Enter, Space. Stage 4 listens on `document`.
- **Dev harness:** [`tests/fixtures/stage1f-keyboard-harness.html`](../tests/fixtures/stage1f-keyboard-harness.html) (`?annotate=1` shows geometry; a status badge appears only after the event fires). Tests: [`tests/stage1f.spec.js`](../tests/stage1f.spec.js).
- **Evidence** (`references/analysis/stage1f/`): `keyboard-comparison.png`, `keyboard-interaction-annotated.png`, `keyboard-focused-state.png`, `keyboard-alignment-matrix.png`, `keyboard-pixel-audit.json`, `stage1f-verify.mjs` (`node references/analysis/stage1f/stage1f-verify.mjs`; starts its own `preview.py` on port 4047).
- Pixel audit: fresh unfocused render, keyboard `0 / 54,000` and full frame `0 / 589,824` changed (`max RGB diff 0`). Zero drift across 5 viewports. Details: `docs/QA-REPORT.md` section 9; decision `ADR-016`.

## 2. Must Be Preserved

- Artwork checksums: `master-reference.png` `CA975031…2B2E`, `master-reference-source.jpg` `C4AD7CFA…B44B5`, `room-base-clean.png` `D455D922…110C`, `room-base.webp` `47AC6E00…C4`.
- Stage 1C CRT assembly and power button (`ADR-013`), Stage 1D/1E locks (`ADR-014`, `ADR-015`).
- `site/404.html` (no hotspot until the terminal exists), `buddy.css`, `buddy.js`, `routes.js`, host pages, `preview.py`, `netlify.toml`, existing tests.

## 3. Automated Tests

- `npm test`: **46 passed, 1 failed, 0 skipped**. The failure is the known `runOpeningWake()` timer race (`tests/stage1.spec.js:38`, line 63), scheduled for Stage 1K and untouched.
- All 10 new Stage 1F tests and all 31 Stage 0 tests pass.

## 4. Known Limitations

- The hotspot is exercised only in the dev harness; production activation waits for the Stage 4 terminal.
- Portrait/mobile (Stage 1M) may crop or shrink the keyboard. Provide a visible accessible terminal control there that dispatches the same `buddy:terminal-requested` event.
- The focus ring is a thin stroke at the room's scale; at `1024 × 576` it is 2 CSS px. Recheck contrast once global lighting states exist.
- **Future accessibility requirement (final assembly):** give the room a concise screen-reader description that mentions the flip clock frozen at `PM 4:04`.

## 5. Stage 1G Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: telephone (`obj-20`–`obj-22`), Option 2 — resting scene untouched, close-up/line-jack hotspot later.
- Reuse `.room-hotspot` + `initRoomHotspots` with a new polygon and event name rather than new hotspot code; reuse `stage1f-verify.mjs` for the resting pixel audit.
- **Await explicit human visual approval of Stage 1F before starting Stage 1G.**
