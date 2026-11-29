# HANDOFF.md — Stage 1G -> Stage 1H

**Last Completed Stage:** Stage 1G — Original Telephone, Cables & Connection Interaction Layer *(Awaiting Human Visual Approval)*  
**Approved Baseline:** Stage 1F `b7d9f69cb05fb5fc16bfc3f1b24f8b1f2608ea7a` (approved)  
**Next Stage:** **Stage 1H — Floppy Disk (`Buddy v0.1`) & Backup Assets**  
**Human Approval Required Before Starting Stage 1H:** **YES**

**Approval record (from the project conversation):** Stages 1C, 1D, 1E and 1F are approved by the project owner. Stage 1G is not yet approved.

---

## 1. Stage 1G Result

- Telephone (`obj-20`), cradled handset (`obj-21`) and coiled cord (`obj-22`) stay inside `room-base.webp` under Option 2. Nothing was extracted, no cradle was reconstructed, and no modem was added.
- **Hotspot (dev harness only):** one `<button>` "Inspect telephone connection" built on the Stage 1F layer.
  - `site/assets/css/hotspots.css`: added `--hs-telephone-*` and `.room-hotspot--telephone`. Box `846,302 178×135` = `82.6171875%, 52.4305556%, 17.3828125%, 23.4375%`.
  - Polygon (master px): `851,328 868,312 900,304 950,302 990,307 1023,318 1023,398 962,398 962,416 951,421 946,434 905,434 884,420 872,398 869,360 862,348 851,346`. It covers the body, handset and cord and clears the mug handle, storage cases, floppy, keyboard and power button.
  - `site/assets/js/room-hotspots.js` reused unchanged.
- **Event contract:** `buddy:connection-requested`, dispatched on the telephone button, `bubbles: true`, `detail: { hotspot: "telephone", input: "pointer" | "keyboard" }`. Exactly one event per click, tap, Enter or Space.
- **Stage 4 connection inspection specification:** `docs/ASSET-PRODUCTION.md` → Stage 1G → "Stage 4 Connection Inspection — Implementation Specification". It is a fictional Evergreen network line, kept distinct from the handset cord, with a button alternative and focus returned to the trigger. No real network changes.
- **Shared harness:** `tests/fixtures/stage1f-keyboard-harness.html` now holds keyboard + telephone (`?annotate=1` shows geometry). Tests: `tests/stage1g.spec.js` (9) + `tests/stage1f.spec.js` (10, unchanged).
- **Evidence** (`references/analysis/stage1g/`): `telephone-comparison.png`, `telephone-interaction-annotated.png`, `telephone-focused-state.png`, `telephone-alignment-matrix.png`, `telephone-pixel-audit.json`, `stage1g-verify.mjs` (`node references/analysis/stage1g/stage1g-verify.mjs`; starts `preview.py` on port 4048).
- Pixel audit: `obj-20`/`21`/`22`, the keyboard recheck and the full frame are all `0` changed (`max RGB diff 0`). Zero drift across 5 viewports. Details: `docs/QA-REPORT.md` section 10; `ADR-017`.

## 2. Must Be Preserved

- Artwork checksums: `master-reference.png` `CA975031…2B2E`, `master-reference-source.jpg` `C4AD7CFA…B44B5`, `room-base-clean.png` `D455D922…110C`, `room-base.webp` `47AC6E00…C4`.
- CRT assembly and power button (`ADR-013`), mug/branding (`ADR-014`), frozen PM 4:04 clock (`ADR-015`), keyboard hotspot (`ADR-016`), telephone hotspot (`ADR-017`).
- `site/404.html` (no hotspots until their features exist), `buddy.*`, `routes.js`, host pages, `preview.py`, `netlify.toml`, existing tests.

## 3. Automated Tests

- `npm test` (single run): **55 passed, 1 failed, 0 skipped**. The failure is the known `runOpeningWake()` race (`tests/stage1.spec.js:38`, this run at line 62: expression `happy` instead of `neutral`), scheduled for Stage 1K and untouched.

## 4. Known Limitations

- Both hotspots exist only in the dev harness until Stage 4 builds the terminal and the inspection view.
- `obj-21` bounds are ~12 px taller than the visible handset; this is documentation only and left unchanged.
- The telephone polygon ends at the right frame edge (`x=1023`); the real handset continues out of frame.
- Portrait/mobile (Stage 1M) needs visible controls that dispatch `buddy:terminal-requested` and `buddy:connection-requested`.
- The harness file name still says "keyboard" although it now holds both hotspots.
- Future accessibility requirement (final assembly): a concise room description that mentions the clock frozen at `PM 4:04`.

## 5. Stage 1H Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: floppy disk `obj-26`/`obj-27` (`798,447 145×83`). This is the first stage that plans an extracted raster (Method B) plus a desk patch (Method C), so it needs the most visual care.
- The keyboard polygon ends at `x=795` and the telephone/cases are above `y≈434`, so a floppy hotspot can be added to the same layer without overlap.
- **Await explicit human visual approval of Stage 1G before starting Stage 1H.**
