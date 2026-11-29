# QA-REPORT.md — Stage 1A Verification Evidence

**Stage:** Stage 1A — Master Visual Reference Lock & Asset Production Blueprint  
**Verification Date:** 29 November 2026  
**Environment:** Windows, Node `v24.22.0`, npm `11.19.1`, Python `3.15.0` (`py -3`), Windows `.NET System.Drawing`, Microsoft Edge (`channel: 'msedge'`), `@playwright/test` `1.65.1`.

---

## 1. Master Reference Integrity Verification

- **Untouched Original JPEG (`references/master-reference-source.jpg`):**
  - Dimensions: `1024 × 576` (`16:9`), Format: `JPEG / JFIF` (`FF D8 FF E0 00 10 4A 46`), Size: `280,311` bytes
  - SHA-256: `C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5`
- **Locked Lossless PNG (`references/master-reference.png`):**
  - Dimensions: `1024 × 576` (`16:9`), Format: `PNG` (1:1 lossless pixel decode), Size: `1,124,038` bytes
  - SHA-256: `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`
- **Annotated Production Guide (`references/analysis/master-annotated.png`):**
  - Verified visually via direct image inspection: all 35 object bounds, CRT glass inner aperture (`376, 136, 298, 221`), sticky note overlap (`651, 116, 71, 68`), interactive anchors, warm lamp light cone, and bottom color legend render cleanly without overlapping or obscuring key image details.
- **Asset Manifest (`references/asset-manifest.json`):**
  - Valid JSON (`55,526` bytes) containing 35 measured objects (`obj-01` through `obj-35`) with exact normalized coordinates and sampled RGB hex values.

---

## 2. Existing Automated Test Suite Audit (`npm test`)

Executed `npm test` against the pre-1A repository state (`c79ddde`, zero edits to `site/` or `tests/` during Stage 1A):
- **Result:** **36 / 37 passed** (`18.3s`)
  - `tests/http.spec.js` (Stage 0): **20 / 20 passed**
  - `tests/routes.spec.js` (Stage 0): **11 / 11 passed**
  - `tests/stage1.spec.js` (previous code-first Stage 1): **5 / 6 passed** — 1 intermittent failure at `tests/stage1.spec.js:63` (`locator('#buddy-face-svg .expr-asleep') expected visible, received hidden`) caused by `runOpeningWake()`'s `280ms` timer firing concurrently after the test called `setExpression('asleep')` (which did not cancel pending wake timers).
- **Stage 0 Health:** **31 / 31 Stage 0 foundation tests pass cleanly.** The flaky wake-timer bug in the superseded code-first `site/assets/js/buddy.js` will be eliminated when `buddy.js` is replaced in Stage 1K.

---

## 3. Image-Processing Toolchain Audit

- **Available locally without extra installs:** Windows PowerShell `.NET System.Drawing` (verified for pixel sampling, lossless PNG conversion, and annotated guide generation) + Node.js/Chromium headless Canvas via existing `@playwright/test`.
- **Not installed locally:** Python `PIL`/`Pillow`, `cv2`, `numpy` (`ImportError`). For Stage 1B–1H WebP export and precision alpha masking, either Chromium headless Canvas (`toDataURL('image/webp', 0.92)` via existing Playwright) or a lightweight single-purpose dev tool (`sharp` or Python `Pillow`) can be evaluated when Stage 1B begins.

---

## 4. Stage 1A Boundary Check

- Zero production site files (`site/404.html`, `site/assets/css/buddy.css`, `site/assets/js/*`, host pages) were altered during Stage 1A.
- Zero artwork extraction, CRT clearing, or gameplay was implemented prematurely.
- Public deployment remains intentionally deferred locally.
