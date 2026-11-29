# QA-REPORT.md — Stage 1C Verification Evidence

**Stage:** Stage 1C — Physical CRT Display, Glass Curvature & Occlusion Layers  
**Approved Baseline:** `8654933d9de2f7c0e3a3a1c909ed77dfddda4ec2` (Stage 1B)  
**Verification Date:** 29 November 2026  
**Environment:** Windows, Node `v24.22.0`, npm `11.19.1`, Windows `.NET System.Drawing`, Microsoft Edge (`channel: 'msedge'`), `@playwright/test` `1.65.1`.

---

## 1. Master & Production Artwork Checksum Preservation

Verified pre- and post-Stage 1C — all locked Stage 1A/1B assets remain bit-for-bit untouched:

| File | Bytes | Verified SHA-256 | Status |
| :--- | ---: | :--- | :--- |
| `references/master-reference.png` | `1,124,038` | `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E` | Exact match |
| `references/analysis/room-base-clean.png` | `1,041,757` | `D455D9220BD5C52E80E6A2A06B1C23191CEA14BE65C804973B8B2E876D34110C` | Exact match |
| `site/assets/artwork/room-base.webp` | `619,602` | `47AC6E00EF13860490AD5AD796A72A2113696D470CD9E395C78637F53E2ED9C4` | Exact match |
| `references/analysis/crt-edit-mask.png` | `2,335` | `F5044A1E6264A961CC348C6DF1F4819B9A5BF95384C3AB698144951B72829DA9` | Exact match |

---

## 2. Browser Pixel-Preservation Audit (`1024 × 576` Empty Assembly vs `room-base-clean.png`)

Rendered `tests/fixtures/stage1c-crt-harness.html?mode=empty&power=normal` at exact `1024 × 576` (`deviceScaleFactor: 1`) in headless Microsoft Edge using production `/assets/artwork/room-base.webp` and `/assets/css/crt.css`, then compared pixel-by-pixel against `references/analysis/room-base-clean.png`:

| Metric | Observed Value |
| :--- | ---: |
| Screenshot dimensions | `1024 × 576` (`589,824` pixels) |
| **Total changed pixels** | **`0`** |
| **Maximum RGB channel difference** | **`0`** |
| **Mean Absolute Error (MAE / channel)** | **`0.000000`** |
| **Sticky note changed pixels (`651..722, 116..184`)** | **`0`** (`max diff = 0`) |
| **CRT outer casing changed pixels** | **`0`** (`max diff = 0`) |
| **Static room changed pixels (outside CRT glass)** | **`0`** (`max diff = 0`) |
| Harness console errors / failed requests | **`0` / `0`** |

No browser screenshot color-management or interpolation drift occurred at `1024 × 576` (`1:1` native scale); every pixel of the live browser render matched the lossless Stage 1B archive bit-for-bit. Visual confirmation plate: `references/analysis/stage1c/static-region-difference.png`.

---

## 3. Multi-Resolution Desktop Scaling Audit (5 Viewports)

Inspected `?mode=grid&power=normal` across all 5 required desktop viewports via Playwright Edge and recorded normalized stage-relative bounding boxes (`getBoundingClientRect()`):

| Viewport | Stage Box `(w × h, left, top)` | CRT Viewport Normalized `(l, t, w, h)` | Power LED Normalized `(l, t, w, h)` | Power Button Normalized `(l, t, w, h)` |
| :--- | :--- | :--- | :--- | :--- |
| `1024 × 576` (`16:9`) | `1024 × 576` (`0, 0`) | `0.369141, 0.237847, 0.285156, 0.376736` | `0.640625, 0.664931, 0.033203, 0.019097` | `0.649414, 0.687500, 0.012695, 0.017334` |
| `1280 × 720` (`16:9`) | `1280 × 720` (`0, 0`) | `0.369141, 0.237847, 0.285156, 0.376736` | `0.640625, 0.664931, 0.033203, 0.019097` | `0.649414, 0.687500, 0.012695, 0.017361` |
| `1440 × 810` (`16:9`) | `1440 × 810` (`0, 0`) | `0.369141, 0.237847, 0.285156, 0.376736` | `0.640625, 0.664931, 0.033203, 0.019097` | `0.649414, 0.687500, 0.012695, 0.017361` |
| `1440 × 900` (`16:10`) | `1440 × 810` (`0, 45`) | `0.369141, 0.237847, 0.285156, 0.376736` | `0.640625, 0.664931, 0.033203, 0.019097` | `0.649414, 0.687500, 0.012695, 0.017361` |
| `1920 × 1080` (`16:9`) | `1920 × 1080` (`0, 0`) | `0.369141, 0.237847, 0.285156, 0.376736` | `0.640625, 0.664931, 0.033203, 0.019097` | `0.649414, 0.687500, 0.012695, 0.017347` |

- **Coordinate Drift:** `0.000000` normalized drift on CRT viewport and power LED across all 5 desktop resolutions (`<= 0.000027` subpixel rounding on the `10px` button height).
- **Non-16:9 Handling (`1440 × 900`):** Exact `16:9` aspect ratio (`1440 × 810`) preserved cleanly with `45px` `#080503` matte bars top and bottom; zero image stretching.

---

## 4. Interactive, Occlusion, Power LED & Reduced-Motion Checks

- **Sticky Note Occlusion (`crt-sticky-occlusion-closeup.png`):** Verified at `400%` zoom under full-bleed bright green phosphor flood (`?mode=sticky-test`). Live display clips cleanly behind the sticky note's left yellow paper edge (`(655,146)->(658,172)`) with zero color bleed, zero fringe, and 100% preserved original paper/ink/shadow pixels.
- **Power Indicator States (`crt-power-led-comparison.png`):** Verified all 5 states at `6×` zoom:
  - `normal`: `opacity: 0` (exact original green LED in `room-base.webp`).
  - `off`: original green spill (`656..690 × 383..394`) completely covered by sampled warm plastic (`#7F4611`–`#824812`) + unlit recessed polycarbonate bar (`#24160A`–`#3A2715`), zero green leak.
  - `standby`: green masked + soft muted amber bar.
  - `error`: green masked + steady restrained crimson bar (zero rapid flashing).
  - `restored`: subtle luminous bright-emerald bar.
- **Keyboard Focus & Reduced Motion:**
  - `Tab` focused `#crt-power-button` (Button 2 center key) with crisp visible `:focus-visible` outline (`#FFE29A` + dark halo), zero overlap with CRT screen (`42px` vertical clearance).
  - `Enter` cycled power state `normal` -> `standby` and updated `aria-label` (`Monitor power indicator control (standby)`) + `aria-live="polite"` status.
  - Under `prefers-reduced-motion: reduce`, `getComputedStyle` confirmed `transitionDuration === "0s"` on both `.crt-power-led` and `.crt-glass-overlay`.

---

## 5. Existing Automated Test Suite Verification (`npm test`)

Executed `npm test` after all Stage 1C code and manifest edits (zero edits to Evergreen host pages, `site/404.html`, `buddy.css`, `buddy.js`, `routes.js`, `host.css`, `preview.py`, `netlify.toml`, or existing test specs):
- **Manifest JSON validation:** `references/asset-manifest.json` parsed cleanly (`valid JSON`).
- **Playwright Result:** **36 passed, 1 failed, 0 skipped** (`27.1s`):
  - `tests/http.spec.js` (Stage 0): **20 / 20 passed**
  - `tests/routes.spec.js` (Stage 0): **11 / 11 passed**
  - `tests/stage1.spec.js` (superseded pre-1A code-first Stage 1): **5 / 6 passed, 1 failed**:
    - Failed: `tests/stage1.spec.js:38:3` (`renders opening dialogue, all 8 reusable expressions, and zero audio elements`, failing at line `63`: `locator('#buddy-face-svg .expr-asleep') expected visible, received hidden`).
    - Cause: Known pre-existing intermittent `runOpeningWake()` `280ms` timer race in superseded `site/assets/js/buddy.js` (documented in Stage 1A and Stage 1B; intentionally left unmasked/undisabled until Stage 1K replaces `buddy.js`).
- **Stage 0 Foundation Health:** **31 / 31 passing** with zero regressions.

---

## 6. Stage 1C Boundary Compliance Check

- Zero modifications to `site/404.html`, host pages, `host.css`, `routes.js`, `preview.py`, `netlify.toml`, `room-base.webp`, `master-reference.png`, or existing Playwright tests.
- Dev harness (`tests/fixtures/stage1c-crt-harness.html`) and all 8 verification plates (`references/analysis/stage1c/*`) live strictly outside `site/`.
- No other props extracted, no global lighting changes, no Buddy final face/dialogue/gameplay, no mobile assembly, and no external deployment performed.
