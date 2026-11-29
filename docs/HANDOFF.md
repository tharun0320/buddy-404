# HANDOFF.md — Stage 1H -> Stage 1I

**Last Completed Stage:** Stage 1H — Original Floppy Disk Extraction, Desk Reconstruction & Physical Interaction *(Awaiting Human Visual Approval)*  
**Baseline:** Stage 1G `058a96ed58e7ff3de574262e2f7b2cef8d7d7b58` (reviewed and recommended for approval; owner authorized Stage 1H)  
**Next Stage:** **Stage 1I — Desk Lamp, Lighting & Shadow Layers**  
**Human Approval Required Before Starting Stage 1I:** **YES**

**Approval record (from the project conversation):** Stages 1C–1F approved by the project owner. Stage 1G reviewed and recommended for approval, with Stage 1H authorized. Stage 1H not yet approved.

---

## 1. Stage 1H Result

- **Resting fidelity:** the room still renders the floppy baked into `room-base.webp`. Resting and returned-after-4-cycles renders are `0 / 589,824` changed.
- **Extracted floppy:** [`site/assets/objects/floppy-disk.webp`](../site/assets/objects/floppy-disk.webp), 147×81, lossless VP8L + alpha, 13,262 B. It is a hand-traced silhouette `828.3,448.7 934.8,464.1 940.5,468.4 942,476 918,526 798,512` containing original pixels only; the handwriting is untouched.
- **Desk patch:** [`site/assets/artwork/desk-patch-floppy.webp`](../site/assets/artwork/desk-patch-floppy.webp), box `794,439 158×101`, lossless, 20,750 B. 10,174 reconstructed px (harmonic fill × real woodgrain from the wood below); everything else is copied from the master. It is a **hidden-surface approximation**.
- **Runtime:**
  - [`site/assets/js/floppy.js`](../site/assets/js/floppy.js): `initFloppy(stage)` returns `{ lift, release, state, destroy }`. States `resting → lifting → selected → returning → resting` live on `.crt-stage[data-floppy-state]`.
  - [`site/assets/css/hotspots.css`](../site/assets/css/hotspots.css): object layers, a 16-master-px lift, a silhouette drop-shadow and the floppy hotspot.
- **Event contract:** `buddy:floppy-requested`, dispatched on the floppy button via `room-hotspots.js`, `bubbles: true`, `detail: { hotspot: "floppy", input: "pointer" | "keyboard" }`.
  - Exactly one event per click, tap, Enter or Space.
  - The disk only moves when it is resting or selected.
  - Stage 3 opens the backup UI on this event and calls `release()` when the UI closes.
- **Harness:** `tests/fixtures/stage1f-keyboard-harness.html` (shared; now keyboard + telephone + floppy). Tests: `tests/stage1h.spec.js` (11).
- **Evidence** (`references/analysis/stage1h/`):
  - Inspection plates: `floppy-extraction-plate.png`, `desk-patch-before-after.png`, `floppy-states-plate.png`, `floppy-lifted-difference.png`, `floppy-alignment-matrix.png`.
  - Native screenshots: `floppy-resting-1024.png`, `floppy-lifted-1024.png`, `floppy-returned-1024.png`, `floppy-focused-1024.png`.
  - Lossless archives and masks: `floppy-disk-archive.png`, `desk-patch-floppy-archive.png`, `floppy-alpha-mask.png`, `desk-patch-hole-mask.png`.
  - Data: `floppy-pixel-audit.json`, `extraction-report.json`.
  - Scripts: `stage1h-extract.mjs`, `stage1h-plates.mjs`, `stage1h-verify.mjs`.
- Details: `docs/QA-REPORT.md` section 11; `ADR-018`.

## 2. Must Be Preserved

- Artwork checksums: `master-reference.png` `CA975031…2B2E`, `master-reference-source.jpg` `C4AD7CFA…B44B5`, `room-base-clean.png` `D455D922…110C`, `room-base.webp` `47AC6E00…C4`.
- ADR-013 to ADR-018 (CRT, mug, frozen clock, keyboard, telephone, floppy).
- `site/404.html` (no hotspots or floppy layers until their features exist), `buddy.*`, `routes.js`, host pages, `preview.py`, `netlify.toml`, existing tests.
- Story rules: 1,440 KB capacity, file list, endings and `REASON.TXT` are unchanged and not implemented.

## 3. Automated Tests

- `npm test` (single run): **66 passed, 1 failed, 0 skipped**. The failure is the known `runOpeningWake()` race (`tests/stage1.spec.js:38`, line 62 this run), scheduled for Stage 1K and untouched.

## 4. Known Limitations

- **Desk patch:** the hidden wood is invented. Grain under the right half is flatter (its donor wood is in the soft foreground shadow) and repeats every 32 rows. Only a ~16 px strip shows under the lifted disk. **This needs human visual review.**
- **Switch frame:** on the first frame of a lift, the CSS contact shadow and patch replace the original shadow band (2,631 px, all inside the authorized box) before motion starts.
- **Edge pixels:** the 245 semi-transparent edge pixels carry ≤2-level rounding from premultiplied canvas encoding.
- **Headless timing:** the first rendered frame after load can take ~1 s, so the tests wait for two animation frames before acting.
- **Resize:** a viewport resize during motion re-times the 260 ms slide, and it settles at the exact anchor.
- **Mobile:** Stage 1M needs a visible ≥44×44 px "Select Buddy's backup disk" control dispatching the same event.
- **Harness name:** the harness file name still says "keyboard".
- **Future accessibility requirement:** the room description must mention the clock frozen at `PM 4:04`.
- **Fallback:** if the patch is rejected, keep the static floppy and use only the hotspot event (remove the object layers).

## 5. Stage 1I Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: desk lamp (`obj-23`/`obj-24`), lighting and shadow overlays.
- Any global lighting overlay must also tint the floppy object, the desk patch and the hotspot focus ring consistently. Place lighting layers above `.room-objects-layer` (z-index 15) or apply the same filter, so a lifted floppy doesn't look unlit.
- **Await explicit human visual approval of Stage 1H (especially the desk patch) before starting Stage 1I.**
