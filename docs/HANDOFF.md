# HANDOFF.md — Stage 1B -> Stage 1C

**Last Completed Stage:** Stage 1B — Exact Master Artwork Preservation & Clean CRT Glass *(Awaiting Human Visual Approval)*  
**Next Stage:** **Stage 1C — CRT Casing, Curved Glass Overlay & Sticky Note Occlusion Layer**  
**Human Approval Required Before Starting Stage 1C:** **YES**

---

## 1. Stage 1B Production & Verification Deliverables

- **Locked Master Reference (Untouched):**
  - [`references/master-reference.png`](../references/master-reference.png) (`1024 × 576`, `1,124,038` bytes, `SHA-256: CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`)
- **Stage 1B Clean Base Plates:**
  - **Lossless PNG Archive:** [`references/analysis/room-base-clean.png`](../references/analysis/room-base-clean.png) (`1024 × 576`, `1,041,757` bytes, `SHA-256: D455D9220BD5C52E80E6A2A06B1C23191CEA14BE65C804973B8B2E876D34110C`)
  - **Lossless WebP Production Asset:** [`site/assets/artwork/room-base.webp`](../site/assets/artwork/room-base.webp) (`1024 × 576`, `619,602` bytes, verified RIFF/WEBP `VP8X` + `ICCP` + `VP8L` lossless, `SHA-256: 47AC6E00EF13860490AD5AD796A72A2113696D470CD9E395C78637F53E2ED9C4`, **`0` changed pixels** vs `room-base-clean.png`)
- **Visual Verification & Audit Plates (Outside `site/`):**
  - [`references/analysis/crt-edit-mask.png`](../references/analysis/crt-edit-mask.png) — Binary authorized CRT edit mask (`45,464` px = `7.71%`).
  - [`references/analysis/crt-before-after.png`](../references/analysis/crt-before-after.png) — 200% zoom side-by-side CRT comparison.
  - [`references/analysis/crt-sticky-zoom.png`](../references/analysis/crt-sticky-zoom.png) — 400% zoom upper-right reflection & sticky-note corner verification.
  - [`references/analysis/room-before-after.png`](../references/analysis/room-before-after.png) — Full `1024 × 576` before/after stack.
  - [`references/analysis/room-difference.png`](../references/analysis/room-difference.png) — 6× amplified pixel-difference map proving zero edits outside CRT mask.
- **Updated Manifest & Docs:** [`references/asset-manifest.json`](../references/asset-manifest.json), [`docs/VISUAL-LOCK.md`](VISUAL-LOCK.md), [`docs/ASSET-INVENTORY.md`](ASSET-INVENTORY.md), [`docs/ASSET-PRODUCTION.md`](ASSET-PRODUCTION.md), [`docs/VISUAL-ACCEPTANCE.md`](VISUAL-ACCEPTANCE.md), [`docs/QA-REPORT.md`](QA-REPORT.md), [`docs/DECISIONS.md`](DECISIONS.md) (`ADR-012`), [`CREDITS.md`](../CREDITS.md).

---

## 2. Locked Owner Decisions Recorded in Stage 1B

1. **Telephone & Modem (Future Stage 1G / Stage 4):** **Option 2 APPROVED** — preserve the original telephone (`obj-20`), handset (`obj-21`), and coiled cord (`obj-22`) untouched in the resting master scene; never add a separate visible modem box to the resting desk; later add a small fictional telephone-line connection close-up/inspection interaction. *(Not implemented in Stage 1B.)*
2. **AI Artwork Disclosure:** Approved master concept artwork was generated using **ChatGPT Image Generation** during concept development (no invented model version). Recorded in `CREDITS.md`, `docs/VISUAL-LOCK.md`, and `references/asset-manifest.json`.

---

## 3. Pixel Preservation & Test Summary

- **Outside-Mask Pixel Preservation:** `0` changed pixels outside `crt-edit-mask.png`, `max RGB diff = 0`, `0` changed pixels on sticky note, `0` changed pixels on outer CRT casing, `0` leaked green bloom pixels (`G - R >= 14`).
- **WebP Fidelity:** Genuine lossless `VP8L` WebP (`0` decoded pixel delta vs `room-base-clean.png` and `0` delta outside mask vs `master-reference.png`).
- **Existing Automated Tests (`npm test`):** **37 / 37 passed** (`20/20` `tests/http.spec.js`, `11/11` `tests/routes.spec.js`, `6/6` `tests/stage1.spec.js`). Zero site pages, scripts, styles, or tests were modified in Stage 1B.

---

## 4. Next Action Required

- **Await explicit human visual approval** of `room-base-clean.png`, `site/assets/artwork/room-base.webp`, and the comparison plates (`crt-before-after.png`, `crt-sticky-zoom.png`, `room-before-after.png`, `room-difference.png`).
- Only after approval, begin **Stage 1C** (sticky note occlusion extraction `site/assets/objects/sticky-note.webp`, CRT bevel/reflection overlay, and aligned LED/button regions).
