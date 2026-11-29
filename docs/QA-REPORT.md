# QA-REPORT.md — Stage 1B Verification Evidence

**Stage:** Stage 1B — Exact Master Artwork Preservation & Clean CRT Glass  
**Approved Baseline:** `f3530f03df3f14a3e9142ea255dd75740a8eacfc` (Stage 1A)  
**Verification Date:** 29 November 2026  
**Environment:** Windows, Node `v24.22.0`, npm `11.19.1`, Python `3.15.0` (`py -3`), Windows `.NET System.Drawing`, Microsoft Edge (`channel: 'msedge'`), `@playwright/test` `1.65.1`.

---

## 1. Locked Master Reference Integrity Verification

Re-verified `references/master-reference.png` directly before and after Stage 1B production:
- **Path:** `references/master-reference.png` (`1024 × 576`, `16:9`, `1,124,038` bytes)
- **Expected SHA-256:** `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`
- **Observed SHA-256:** `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E` (**EXACT MATCH — UNTOUCHED**)
- **`references/master-reference-source.jpg`:** Untouched (`280,311` bytes).

---

## 2. Programmatic Pixel-Difference Audit (`room-base-clean.png` vs `master-reference.png`)

Target mask (`references/analysis/crt-edit-mask.png`, `SHA-256: F5044A1E6264A961CC348C6DF1F4819B9A5BF95384C3AB698144951B72829DA9`): union of three rounded rectangles strictly inside the CRT dark glass (`408..616 × 152..276`, `390..662 × 258..312`, `384..666 × 302..343`) with hard sticky-note exclusion (`x >= 644, y <= 190`) and `7px` inner smoothstep feather.

| Audit Metric | Verified Result | Pass Condition |
| :--- | ---: | :--- |
| Image dimensions | `1024 × 576` | Exact `1024 × 576` |
| Total pixels | `589,824` | — |
| Authorized CRT edit mask pixels | `45,464` (`7.71%`) | Strictly inside CRT glass |
| Total changed pixels | `44,152` | Inside mask only |
| **Changed pixels OUTSIDE authorized mask** | **`0`** | **MUST BE `0`** |
| **Max RGB channel diff OUTSIDE mask** | **`0`** | **MUST BE `0`** |
| Max RGB channel diff INSIDE mask | `223` | Expected (phosphor text removal) |
| **Sticky note changed pixels (`651..722, 116..184`)** | **`0`** | **MUST BE `0`** |
| **Outer CRT casing changed pixels (outside `376..674, 136..357`)** | **`0`** | **MUST BE `0`** |
| Residual CRT green bloom pixels (`G - R >= 14`) outside mask | `0` | `0` leaked glow |

---

## 3. Production Asset Lossless WebP Verification (`site/assets/artwork/room-base.webp`)

- **Local Encoder Audit:** `cwebp`, `dwebp`, `magick`, `ffmpeg`, `sharp`, and Python `PIL`/`cv2`/`numpy` are not installed locally. Chromium Edge headless Canvas (`canvas.toDataURL('image/webp', 1.0)` via existing `@playwright/test`, zero added packages) was tested and verified at bitstream and decoded-pixel levels.
- **RIFF Container & Chunks (verified on `site/assets/artwork/room-base.webp`):**
  - Header: `RIFF` / `WEBP`
  - Chunks: `VP8X` (`10` B) + `ICCP` (`456` B) + **`VP8L`** (`619,100` B — genuine lossless WebP)
- **File Sizes & Checksums:**
  - Lossless PNG archive (`references/analysis/room-base-clean.png`): `1,041,757` bytes (`SHA-256: D455D9220BD5C52E80E6A2A06B1C23191CEA14BE65C804973B8B2E876D34110C`)
  - Lossless WebP production asset (`site/assets/artwork/room-base.webp`): `619,602` bytes (~40.5% smaller, `SHA-256: 47AC6E00EF13860490AD5AD796A72A2113696D470CD9E395C78637F53E2ED9C4`)
- **Decoded Pixel-by-Pixel Verification (Edge Canvas round-trip decode):**
  - `room-base.webp` vs `room-base-clean.png`: **`0` changed pixels**, **`max RGB diff = 0`** across all `589,824` pixels.
  - `room-base.webp` vs `references/master-reference.png` outside mask: **`0` changed pixels**, **`max RGB diff = 0`**.

---

## 4. Multi-Zoom & Display-Scaling Visual Inspection

Directly inspected all generated comparison plates and rendered viewport captures:
- **`100%` full room (`references/analysis/room-base-clean.png`, `references/analysis/room-before-after.png`):** Lighting, woodgrain, lamp cone, banner, `November 1995` calendar, `Operator's Manual`, flip clock `PM 4 04`, keyboard, coffee mug, telephone, floppy disk `Buddy v0.1`, and background props are 100% indistinguishable from the locked master.
- **`200%` CRT crop (`references/analysis/crt-before-after.png`):** Buddy's face, 3 sparkles, `404: DON'T SAVE ME`, `> The page you're looking for isn't here.`, block cursor, and green phosphor halo are completely removed with smooth curved dark glass continuity and zero halo or smudge artifacts.
- **`400%` Sticky Note + Reflection Corner (`references/analysis/crt-sticky-zoom.png`):** Sticky note paper texture, Buddy ink doodle, curled edge, cast shadow on bezel/glass, upper-right warm lamp reflection, and curved bevel are 100% untouched.
- **Difference Plate (`references/analysis/room-difference.png`):** 6× amplified difference is 100% confined inside the targeted CRT mask; zero pixels change anywhere else in the room.
- **`3×`-Gain Dark-Glass Forensic Audit:** Caught a subtle `18px`/`34px` repeating micro-tile in Pass 2; Pass 3 replaced tiled donor sampling with exact real row-scanline + 8px vertical column-grid phase + empirically matched non-repeating Gaussian micro-grain. Re-verified Pass 3 at `3×` gain: zero repeating tiles, zero horizontal seams, zero ghosting.
- **Viewport Scaling Checks (Playwright Edge):** Inspected rendered `room-base-clean.png` at **`1920 × 1080`** and **`1440 × 810`**; clean dark CRT glass, bezel curvature, and room atmosphere scale cleanly with zero artifacts.

---

## 5. Existing Automated Test Suite Verification (`npm test`)

Executed `npm test` after all Stage 1B asset and manifest updates (zero edits to `site/404.html`, `buddy.css`, `buddy.js`, host pages, `routes.js`, `netlify.toml`, `preview.py`, or `tests/`):
- **Manifest JSON validation:** `references/asset-manifest.json` parsed cleanly (`valid JSON`).
- **Playwright Result:** **37 / 37 passed** (`16.6s`)
  - `tests/http.spec.js` (Stage 0): **20 / 20 passed**
  - `tests/routes.spec.js` (Stage 0): **11 / 11 passed**
  - `tests/stage1.spec.js` (superseded pre-1A code-first Stage 1): **6 / 6 passed** *(Note: pre-existing intermittent `runOpeningWake()` timer race at `tests/stage1.spec.js:63` remains untouched in superseded `buddy.js` and will be cleanly replaced in Stage 1K.)*

---

## 6. Stage 1B Boundary Compliance Check

- Zero changes to `site/404.html`, `site/assets/css/buddy.css`, `site/assets/js/*`, Evergreen host pages, `netlify.toml`, `preview.py`, or existing test files.
- Zero premature extraction of sticky note, floppy disk, telephone, or other objects (deferred to Stages 1C–1H).
- Zero live CRT screen, lighting overlays, dialogue, or gameplay implemented prematurely.
- Zero external deployment performed.
