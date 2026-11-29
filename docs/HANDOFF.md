# HANDOFF.md — Stage 1D -> Stage 1E

**Last Completed Stage:** Stage 1D — Coffee Cup & Evergreen Branding Preservation *(Awaiting Human Visual Approval)*  
**Approved Baseline:** Stage 1C `df2cbbfd4da0ea02f50ab81801f3f84d881efbd0` (approved)  
**Next Stage:** **Stage 1E — Flip Clock (`PM 4 04`)**  
**Human Approval Required Before Starting Stage 1E:** **YES**

---

## 1. Stage 1D Result

- The coffee mug (`obj-18-coffee-cup`, `753,335 113×110`, zIndex `52`) and its integral Evergreen logo (`obj-19-cup-logo`, `785,360 38×45`, zIndex `53`) are **verified preserved static assets** rendered directly from `site/assets/artwork/room-base.webp`. Manifest status: `verified-preserved-stage-1d`.
- **No separate asset extraction was required.** No `coffee-cup.webp`, transparent cut-out, background patch, duplicate raster, hotspot, keyboard tab stop, steam, animation, CSS or JS was added (`ADR-014`).
- Decoded RGB audit: mug region `12,430` px, `0` changed, `max RGB diff 0` (master vs `room-base-clean.png`, vs `room-base.webp`, vs Stage 1C empty render). All four Evergreen branding regions (`obj-02` banner, `obj-33` CRT chin, `obj-19` mug, `obj-29` manual) also `0` changed.
- Evidence (QA only, outside `site/`):
  - [`references/analysis/stage1d/mug-branding-comparison.png`](../references/analysis/stage1d/mug-branding-comparison.png) — mug crops (master / `room-base.webp` / Stage 1C render / ×20 diff / context) + branding crops (master vs `room-base.webp`).
  - [`references/analysis/stage1d/mug-branding-pixel-audit.json`](../references/analysis/stage1d/mug-branding-pixel-audit.json) — raw measurements.
  - [`references/analysis/stage1d/stage1d-verify.mjs`](../references/analysis/stage1d/stage1d-verify.mjs) — reproducible check (`node references/analysis/stage1d/stage1d-verify.mjs`).
- Details: `docs/QA-REPORT.md` section 7.

## 2. Must Be Preserved (unchanged in Stage 1D)

- Artwork checksums: `master-reference.png` `CA975031…2B2E`, `master-reference-source.jpg` `C4AD7CFA…B44B5`, `room-base-clean.png` `D455D922…110C`, `room-base.webp` `47AC6E00…C4`.
- Stage 1C CRT assembly (`site/assets/css/crt.css`, `tests/fixtures/stage1c-crt-harness.html`, `references/analysis/stage1c/*`) and all `ADR-013` decisions.
- `site/404.html`, `buddy.css`, `buddy.js`, `routes.js`, Evergreen host pages, `preview.py`, `netlify.toml`, existing tests.

## 3. Automated Tests

- `npm test` (single run after Stage 1D edits): **37 passed, 0 failed**.
- The intermittent `runOpeningWake()` timer race (`tests/stage1.spec.js:38`) did not fire on this run but is **not fixed**; it remains scheduled for Stage 1K and the test is untouched.

## 4. Known Limitations

- `obj-33-crt-evergreen-logo` bounds clip the trailing "N" of "EVERGREEN" by a few pixels. Documentation-only (pixels preserved in `room-base.webp`); left uncorrected.
- The browser render compared is the Stage 1C empty capture (`references/analysis/stage1c/crt-empty-assembly.png`); no new browser capture was taken because no runtime code changed.

## 5. Stage 1E Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: preserve the flip clock (`obj-15`, `69,252 187×92`) and base unit (`obj-16`) directly in `room-base.webp`; optional flap overlay only if Stage 2–3 needs a flip cue.
- `references/analysis/stage1d/stage1d-verify.mjs` can be adapted for the same region audit on `obj-15`/`obj-16`.
- **Await explicit human visual approval of Stage 1D before starting Stage 1E.**
