# HANDOFF.md — Stage 1E -> Stage 1F

**Last Completed Stage:** Stage 1E — Vintage Flip Clock & Base Unit Preservation *(Awaiting Human Visual Approval)*  
**Approved Baseline:** Stage 1D `f8402fa313cd8708510b62977de0316a3d16ed5a` (approved)  
**Next Stage:** **Stage 1F — Vintage Keyboard & Physical Controls**  
**Human Approval Required Before Starting Stage 1F:** **YES**

---

## 1. Stage 1E Result

- The flip clock (`obj-15-flip-clock`, `69,252 187×92`, zIndex `38`) and base unit (`obj-16-clock-base-unit`, `44,332 249×116`, zIndex `35`) are **verified preserved static assets** rendered directly from `site/assets/artwork/room-base.webp`. Manifest status: `verified-preserved-stage-1e`.
- **The clock is permanently frozen at `PM 4:04`** (`ADR-015`). It is never synced to visitor time. `REASON.TXT` local timestamps are a separate system and unchanged.
- **No extraction, animation or runtime work was needed.** No clock image, flap overlay, ticking, countdown, hotspot, CSS or JS was added.
- Decoded RGB audit: clock `17,204` px and base `28,884` px, `0` changed, `max RGB diff 0` (master vs `room-base-clean.png`, vs `room-base.webp`, vs Stage 1C empty render).
- Red indicators unchanged: bright LED `230,385 4×5`, dim indicator `217,386 1×2`.
- Stage 1D follow-up (docs only): `obj-33` measured correction `353,379 98×27` recorded as `measuredBoundsCorrectionStage1E`; `sourceBounds` unchanged.
- Evidence (QA only, outside `site/`):
  - [`references/analysis/stage1e/flip-clock-base-comparison.png`](../references/analysis/stage1e/flip-clock-base-comparison.png)
  - [`references/analysis/stage1e/flip-clock-base-pixel-audit.json`](../references/analysis/stage1e/flip-clock-base-pixel-audit.json)
  - [`references/analysis/stage1e/stage1e-verify.mjs`](../references/analysis/stage1e/stage1e-verify.mjs) (`node references/analysis/stage1e/stage1e-verify.mjs`)
- Details: `docs/QA-REPORT.md` section 8.

## 2. Must Be Preserved (unchanged in Stage 1E)

- Artwork checksums: `master-reference.png` `CA975031…2B2E`, `master-reference-source.jpg` `C4AD7CFA…B44B5`, `room-base-clean.png` `D455D922…110C`, `room-base.webp` `47AC6E00…C4`.
- Stage 1C CRT assembly (`site/assets/css/crt.css`, harness, `ADR-013`), Stage 1D mug/branding lock (`ADR-014`).
- `site/404.html`, `buddy.css`, `buddy.js`, `routes.js`, Evergreen host pages, `preview.py`, `netlify.toml`, existing tests.

## 3. Automated Tests

- `npm test` (single run after Stage 1E edits): **37 passed, 0 failed**.
- The `runOpeningWake()` timer race (`tests/stage1.spec.js:38`) did not fire on this run. A pass does **not** mean it is fixed; it remains scheduled for Stage 1K and the test is untouched.

## 4. Known Limitations

- The browser render compared is the Stage 1C empty capture; no new capture was taken because no runtime code changed.
- The frozen `4:04` is visual only. The room image is `aria-hidden`, so screen-reader users do not hear it; any text cue belongs to a later story/UI stage.

## 5. Stage 1F Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: vintage keyboard (`obj-17`, `258,433 540×100`) and physical controls.
- `references/analysis/stage1e/stage1e-verify.mjs` can be pointed at new regions for the same audit.
- **Await explicit human visual approval of Stage 1E before starting Stage 1F.**
