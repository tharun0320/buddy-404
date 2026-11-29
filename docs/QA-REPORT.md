# QA-REPORT.md — Stage 1C–1H Verification Evidence

> Stage 1D results are in section 7, 1E in section 8, 1F in section 9, 1G in section 10, 1H in section 11. Sections 1–6 are the unchanged Stage 1C record.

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

---

## 7. Stage 1D — Coffee Cup & Evergreen Branding Verification

**Approved Baseline:** `df2cbbfd4da0ea02f50ab81801f3f84d881efbd0` (Stage 1C)
**Decoder:** Microsoft Edge (Playwright `channel: 'msedge'`), `createImageBitmap(..., { colorSpaceConversion: 'none' })` → `OffscreenCanvas.getImageData`. Script: `references/analysis/stage1d/stage1d-verify.mjs`.

### 7.1 Checksums (unchanged)

| File | Verified SHA-256 |
| :--- | :--- |
| `references/master-reference.png` | `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E` |
| `references/master-reference-source.jpg` | `C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5` |
| `references/analysis/room-base-clean.png` | `D455D9220BD5C52E80E6A2A06B1C23191CEA14BE65C804973B8B2E876D34110C` |
| `site/assets/artwork/room-base.webp` | `47AC6E00EF13860490AD5AD796A72A2113696D470CD9E395C78637F53E2ED9C4` |

### 7.2 Region pixel audit (master vs `room-base-clean.png` / `room-base.webp` / Stage 1C empty render)

| Region | Bounds | Compared px | Changed px (all three pairs) | Max RGB diff |
| :--- | :--- | ---: | ---: | ---: |
| `obj-18-coffee-cup` | `753,335 113×110` | `12,430` | `0` | `0` |
| `obj-19-cup-logo` | `785,360 38×45` | `1,710` | `0` | `0` |
| `obj-02-evergreen-banner` | `595,0 253×118` | `29,854` | `0` | `0` |
| `obj-33-crt-evergreen-logo` | `353,379 92×27` | `2,484` | `0` | `0` |
| `obj-29-operator-manual` | `0,432 260×144` | `37,440` | `0` | `0` |

Full frame: `room-base-clean.png` vs `room-base.webp` `0 / 589,824` changed; `room-base.webp` vs Stage 1C empty render (`references/analysis/stage1c/crt-empty-assembly.png`) `0 / 589,824` changed.

### 7.3 Measurement and visual checks

- **Sampled colours:** `#FFF2BB` present exactly at `(806,344)` on the rim highlight; `#975623` nearest `#985622` (Δ1); logo `#47290C` nearest `#47280C` at `(801,367)` (Δ1). The swatches match real pixels.
- **Bounds:** `obj-18` encloses rim, visible interior, body, both bottom bands and the right-facing handle; `obj-19` encloses the 3-tier pine mark. No correction applied. The soft contact shadow fades just below `y=445`.
- **Visual (plate `references/analysis/stage1d/mug-branding-comparison.png`):** silhouette, rim and interior, handle, warm upper-right lighting, glaze texture, pine logo, two dark-green bands, contact shadow, perspective, and placement right of the monitor and left of the telephone/cord are identical across master, `room-base.webp` and the Stage 1C render. No steam, liquid or added reflections.
- **Observation:** `obj-33` bounds clip the trailing "N" of "EVERGREEN" by a few pixels. Documentation-only (pixels are preserved in `room-base.webp`); not corrected.

### 7.4 `npm test` (single run, after Stage 1D edits)

**37 passed, 0 failed** (`13.9s`). The known intermittent `runOpeningWake()` timer race (`tests/stage1.spec.js:38`) did not fire on this run; it is not fixed and remains scheduled for Stage 1K. The test was not hidden, disabled or weakened.

### 7.5 Boundary compliance

No changes to `site/`, Evergreen host pages, `preview.py`, `netlify.toml`, production artwork, the Stage 1C CRT assembly, or existing tests. QA evidence lives only in `references/analysis/stage1d/`.

---

## 8. Stage 1E — Flip Clock & Base Unit Verification

**Approved Baseline:** `f8402fa313cd8708510b62977de0316a3d16ed5a` (Stage 1D)
**Method:** same decoder as section 7. Script: `references/analysis/stage1e/stage1e-verify.mjs`.

### 8.1 Checksums (unchanged)

All four locked files match section 7.1 exactly (`CA975031…2B2E`, `C4AD7CFA…B44B5`, `D455D922…110C`, `47AC6E00…C4`).

### 8.2 Region pixel audit (master vs `room-base-clean.png` / `room-base.webp` / Stage 1C empty render)

| Region | Bounds | Compared px | Changed px (all three pairs) | Max RGB diff |
| :--- | :--- | ---: | ---: | ---: |
| `obj-15-flip-clock` | `69,252 187×92` | `17,204` | `0` | `0` |
| `obj-16-clock-base-unit` | `44,332 249×116` | `28,884` | `0` | `0` |

Full frame: `room-base-clean.png` vs `room-base.webp` and `room-base.webp` vs Stage 1C render both `0 / 589,824` changed.

### 8.3 Measurement and visual checks

- **Sampled colours:** clock numeral `#916646` exact at `(196,300)`; shell `#532008` nearest `#531F07` (Δ1); display `#1C0C04` nearest `#1B0D04` (Δ1); base red LED `#FB5F48` exact at `(231,388)`.
- **Red indicators:** bright LED `230,385 4×5` (peak `#FF866B`) and a dim secondary indicator `217,386 1×2` (peak `#B6473C`). Unchanged and steady.
- **Visual (plate `references/analysis/stage1e/flip-clock-base-comparison.png`):** burnt-orange rounded shell, dark recessed window, split-flap digits reading `PM 4 04` in warm beige, wear, upper-right lamp highlights and contact shadow onto the base are identical across master, `room-base.webp` and the Stage 1C render. The base unit's dark casing, textured grille, two knobs, recessed bay and red indicators are identical; it sits directly beneath the clock as in the master. No differences observed.
- **Bounds:** confirmed; no correction. `obj-16` bounds also take in the pen holder (`obj-30`) at left and the manual (`obj-29`) corner at the bottom, which occlude it in the master.
- **Stage 1D follow-up (documentation only):** column scan of `obj-33` shows the trailing "N" ink ends at `x=450`. Recorded as `measuredBoundsCorrectionStage1E` (`353,379 98×27`) in the manifest; `sourceBounds` and artwork unchanged.

### 8.4 `npm test` (single run, after Stage 1E edits)

**37 passed, 0 failed** (`29.9s`). The `runOpeningWake()` timer race did not fire on this run; a pass does not mean it is fixed. It remains scheduled for Stage 1K and the test is untouched.

### 8.5 Boundary compliance

No changes to `site/`, Evergreen host pages, `preview.py`, `netlify.toml`, production artwork, the CRT assembly, or existing tests. QA evidence lives only in `references/analysis/stage1e/`.

---

## 9. Stage 1F — Keyboard Preservation & Hotspot Verification

**Approved Baseline:** `c855f836c31b9a09a5589d6cf577296ad0a1d1e1` (Stage 1E)
**Method:** fresh capture of `tests/fixtures/stage1f-keyboard-harness.html` served by `preview.py` (route-intercepted, as in Stage 1C) in headless Edge at `1024 × 576`, DPR 1, pointer off the keyboard, nothing focused; decoded with the section 7 pipeline. Script: `references/analysis/stage1f/stage1f-verify.mjs`.

### 9.1 Checksums (unchanged)

All four locked files match section 7.1 exactly (`CA975031…2B2E`, `C4AD7CFA…B44B5`, `D455D922…110C`, `47AC6E00…C4`).

### 9.2 Keyboard properties

- `obj-17-keyboard` bounds `258,433 540×100` (zIndex 60) match the manifest; normalized `25.1953125%, 75.1736111%, 52.734375%, 17.3611111%` confirmed (`258/1024`, `433/576`, `540/1024`, `100/576`).
- Silhouette traced at 5× zoom: hit polygon `292,434 746,433 795,503 795,527 263,530 262,505` (master px). It stays inside the `obj-17` bounds, `≥2 px` clear of the manual (`x≤260`) and floppy (`x≥799`), and `~19 px` below the CRT power button hit area (`y≤414`).

### 9.3 Pixel audit (resting, hotspot present, unfocused)

| Comparison | Compared px | Changed | Max RGB diff |
| :--- | ---: | ---: | ---: |
| Keyboard region: master vs `room-base-clean.png` | `54,000` | `0` | `0` |
| Keyboard region: master vs `room-base.webp` | `54,000` | `0` | `0` |
| Keyboard region: master vs fresh render | `54,000` | `0` | `0` |
| Full frame: fresh render vs `room-base-clean.png` | `589,824` | `0` | `0` |
| Full frame: fresh render vs `room-base.webp` | `589,824` | `0` | `0` |

Focused state (expected to differ): `10,534` px changed, all along the focus ring. Visual check: keycaps, legends, numeric keypad, spacebar, wear, warm highlights, inter-key shadows and the desk contact shadow are identical; no discrepancies.

### 9.4 Responsive alignment (5 viewports)

Hotspot box `0.251953, 0.751736, 0.527344, 0.173611` and polygon `0.255859, 0.751736, 0.520508, 0.168403` at `1024×576`, `1280×720`, `1440×810`, `1440×900` (letterboxed) and `1920×1080`: zero drift, `0` console errors.

### 9.5 Accessibility and interaction (`tests/stage1f.spec.js`, 10 tests)

- One button, accessible name "Open Buddy's terminal"; Tab order: CRT power button, then keyboard (no extra tab stops).
- Enter and Space each dispatch one `buddy:terminal-requested` (`input: "keyboard"`); mouse click (`input: "pointer"`) and touch tap both dispatch.
- Clicks on the floppy, manual and the empty corners of the bounding box do not dispatch. The power button still cycles its LED and does not dispatch.
- Cursor `pointer` over the polygon only. Stroke `none` at rest, focus ring on `:focus-visible`. `0s` transition under `prefers-reduced-motion: reduce`.
- Production `/nope` has no hotspot.

### 9.6 `npm test`

**46 passed, 1 failed, 0 skipped** (`1.1m`). Failure: `tests/stage1.spec.js:38` (line `63`, `.expr-asleep` hidden) — the known `runOpeningWake()` timer race, unchanged and scheduled for Stage 1K; not hidden or weakened. All 10 Stage 1F tests and all 31 Stage 0 tests passed.
Note: a typo in the command line started a second `npm test` whose output was discarded; only the run above is recorded.

### 9.7 Boundary compliance

No changes to `site/404.html`, `crt.css`, `buddy.css`, `buddy.js`, `routes.js`, host pages, `preview.py`, `netlify.toml`, artwork, the Stage 1C harness, or existing tests. New production-side files (`hotspots.css`, `room-hotspots.js`) are not referenced by any public page yet.

---

## 10. Stage 1G — Telephone, Handset & Cord Preservation and Hotspot

**Approved Baseline:** `b7d9f69cb05fb5fc16bfc3f1b24f8b1f2608ea7a` (Stage 1F)
**Tools:** Playwright `1.65.1` driving headless Microsoft Edge; `preview.py` on port 4048; the section 7 decoder (`createImageBitmap` with `colorSpaceConversion: 'none'`). Script: `references/analysis/stage1g/stage1g-verify.mjs` (adapted from the Stage 1F script).

### 10.1 Checksums (unchanged)

All four locked files match section 7.1 exactly (`CA975031…2B2E`, `C4AD7CFA…B44B5`, `D455D922…110C`, `47AC6E00…C4`).

### 10.2 Measurements

- `obj-20-telephone` `846,302 178×120`: matches (base bottom ~`y421`, right edge at the frame).
- `obj-21-handset` `848,302 176×66`: contains the handset, but the visible bottom is ~`y348–356`, about 12 px above the box bottom. Left unchanged.
- `obj-22-phone-cord` `859,348 100×89`: matches (connector ~`859,348`, lower loop ~`y434`, runs behind the cases at ~`x960`).
- Hit polygon `851,328 868,312 900,304 950,302 990,307 1023,318 1023,398 962,398 962,416 951,421 946,434 905,434 884,420 872,398 869,360 862,348 851,346` inside box `846,302 178×135` (normalized `82.6171875%, 52.4305556%, 17.3828125%, 23.4375%`).
- Manifest changes (documented, not silent): `obj-21`/`obj-22` set `interactive: false` and marked part of the `obj-20` hotspot; render methods updated to preserved/not extracted. No bounds changed.

### 10.3 Pixel audit (fresh render, keyboard + telephone hotspots present, unfocused)

| Region | Compared px | Changed vs master (clean / webp / render) | Max RGB diff |
| :--- | ---: | ---: | ---: |
| `obj-20-telephone` | `21,360` | `0 / 0 / 0` | `0` |
| `obj-21-handset` | `11,616` | `0 / 0 / 0` | `0` |
| `obj-22-phone-cord` | `8,900` | `0 / 0 / 0` | `0` |
| Telephone hotspot box | `24,030` | `0 / 0 / 0` | `0` |
| `obj-17-keyboard` (recheck) | `54,000` | `0 / 0 / 0` | `0` |
| Full frame: render vs `room-base-clean.png` / `room-base.webp` | `589,824` | `0 / 0` | `0` |

Focused telephone state (expected): `4,683` px changed, all on the focus ring. Visual check: casing, handset silhouette, keypad and key details, coil curvature, lamp highlights, contact shadows, mug and storage-case occlusion are identical; no discrepancies.

### 10.4 Responsive alignment

Telephone box `0.826172, 0.524306, 0.173828, 0.234375`, polygon `0.831055, 0.524306, 0.167969, 0.229167`, keyboard box unchanged, at `1024×576`, `1280×720`, `1440×810`, `1440×900` (letterboxed) and `1920×1080`. `0` console errors.

### 10.5 Interaction and accessibility (`tests/stage1g.spec.js`, 9 tests; `tests/stage1f.spec.js` still 10/10 on the extended harness)

- One button "Inspect telephone connection". Focus order: power button → keyboard → telephone.
- Click on the keypad, touch tap on the handset, Enter and Space each fire exactly one `buddy:connection-requested` (`hotspot: "telephone"`, `input: "pointer"` / `"keyboard"`).
- Mug body, mug handle, floppy, storage cases, wall above the phone, desk below the cord and foreground desk fire nothing. The keyboard fires only `buddy:terminal-requested`. The power button still cycles its LED and fires neither event.
- Focus ring only on the focused hotspot; `0s` transition under reduced motion. Production `/nope` has no hotspot (Stage 1F test).

### 10.6 `npm test` (single run)

**55 passed, 1 failed, 0 skipped** (`1.4m`). Failure: `tests/stage1.spec.js:38`, this time at line `62` (`data-expression` expected `neutral`, received `happy`). It is the same known `runOpeningWake()` timer race: the wake timer overwrote the expression after the test set it. Scheduled for Stage 1K; `stage1.spec.js` and `buddy.js` are untouched. All 19 hotspot tests and all 31 Stage 0 tests passed.

### 10.7 Approval reconciliation

Approvals stated in the project conversation: Stage 1C (in the Stage 1D instructions), 1D (in 1E), 1E (in 1F), 1F (in 1G). Manifest stage statuses, `docs/ASSET-PRODUCTION.md` and `docs/VISUAL-ACCEPTANCE.md` were updated to match. Stage 1G is **not** approved yet.

### 10.8 Boundary compliance

No changes to artwork, `site/404.html`, `crt.css`, `buddy.*`, `routes.js`, `room-hotspots.js`, host pages, `preview.py`, `netlify.toml`, the Stage 1C harness, or existing test files. The Stage 1F harness was extended (telephone button, annotations, separate `connectionEvents` list); its keyboard markup and behaviour are unchanged.

---

## 11. Stage 1H — Floppy Extraction, Desk Reconstruction & Interaction

**Baseline:** `058a96ed58e7ff3de574262e2f7b2cef8d7d7b58` (Stage 1G — reviewed and recommended for approval; owner authorized Stage 1H)
**Tools actually used:** Playwright `1.65.1` driving headless Microsoft Edge; canvas decode with `colorSpaceConversion: 'none'`; `OffscreenCanvas.convertToBlob('image/webp', quality 1)` for lossless VP8L. Python/Pillow could not be used (`_imaging` DLL blocked by Windows Application Control). No generative or AI image tools.
**Scripts:** `references/analysis/stage1h/stage1h-extract.mjs` (assets), `stage1h-plates.mjs` (inspection plates), `stage1h-verify.mjs` (browser audit; starts `preview.py` on port 4049).

### 11.1 Checksums (unchanged)

All four locked files match section 7.1 exactly (`CA975031…2B2E`, `C4AD7CFA…B44B5`, `D455D922…110C`, `47AC6E00…C4`).

### 11.2 Floppy measurements and extraction

- Manifest `obj-26` `798,447 145×83` (includes the contact shadow); `obj-27` label `816,479 96×41`. Both left unchanged.
- Physical silhouette (hand-traced at 5–6×): `828.3,448.7 934.8,464.1 940.5,468.4 942,476 918,526 798,512`, spanning `798..942 × 449..526`. Automatic saturation segmentation was tried and rejected: the warm grade makes the shell as saturated as the wood.
- Alpha: anti-aliased polygon fill. `7,655` opaque px (original RGB) + `245` edge px with fractional alpha. Two refinement passes removed a wood fringe on the top edge and the rounded top-right corner. Inspected over dark, light, original desk and reconstructed patch (`floppy-extraction-plate.png`).
- `site/assets/objects/floppy-disk.webp`: 147×81, `VP8X + ICCP + VP8L` (lossless, alpha), 13,262 B, SHA-256 `1210A9A0…583DEC`. Round trip: `0` opaque RGB changes, `0` alpha changes; the 245 partial-alpha px differ by ≤2 levels (premultiplied canvas rounding).

### 11.3 Desk reconstruction (hidden-surface approximation)

- `site/assets/artwork/desk-patch-floppy.webp`: box `794,439 158×101`, `VP8L` lossless, 20,750 B, SHA-256 `A69E83A5…25D922`; round trip `0` changes.
- Reconstructed area: `10,174` px inside `798,444 149×90` = silhouette + 5 px + contact-shadow band, excluding keyboard, mug base, cord loop and storage cases (`desk-patch-hole-mask.png`). Every other patch pixel is copied unchanged from the master.
- Method: harmonic (Laplace) brightness fill from the surrounding wood × woodgrain ratio from the real wood band directly below (rows 535–550, same columns, mirrored per row), faded in over 3 px.
- Iterations: version 1 (per-column mirrored detail) showed a ghost outline and blocky grain; version 2 (5 px dilation, protected boundaries) removed the outline; version 3 (per-row donor ratio) made the grain continuous.
- Honest limits: the hidden wood is invented, not recovered. Grain under the right half is flatter (donor wood there is in the soft foreground shadow), and grain repeats every 32 rows. In use only the ~16 px strip below a lifted disk is exposed.

### 11.4 Browser pixel audit (`floppy-pixel-audit.json`)

| State (1024×576, DPR 1, debug badge hidden) | Changed / 589,824 | Max RGB diff | Outside authorized box `784,424 170×124` |
| :--- | ---: | ---: | ---: |
| Resting (fresh, unfocused) | `0` | `0` | — |
| Lifted / selected | `13,312` | `169` | `0` |
| Returned after 4 lift/return cycles (1 API + 3 pointer) | `0` | `0` | — |
| Switch frame (layers swapped at anchor, before motion; diagnostic) | `2,631` | `172` | `0` |
| Keyboard focus on floppy (not selected) | `3,628` (focus ring) | `239` | `0` |

The floppy region `797,447 147×81` is `0` changed between master, `room-base-clean.png`, `room-base.webp` and the resting render. The switch frame is the single frame where the patch and CSS contact shadow replace the original shadow band before the lift starts; its differences are confined to the disk's edges and the band under it.

### 11.5 Responsive alignment (lifted, `?annotate=1`)

Floppy object `0.77832, 0.748264, 0.143555, 0.140625` (lifted top = anchor − 16/576) and desk patch `0.775391, 0.762153, 0.154297, 0.175347` at `1024×576`, `1280×720`, `1440×810` / `1440×900` (top `0.748245`, sub-pixel rounding), `1920×1080`; keyboard and telephone boxes unchanged; `0` console errors. Resizing while lifted settles at the exact lifted anchor; release then restores the resting anchor (test).

### 11.6 Interaction and accessibility (`tests/stage1h.spec.js`, 11 tests)

- One button "Select Buddy's backup disk"; focus order power → keyboard → telephone → floppy; focus alone leaves the state `resting`; the focus ring traces the silhouette.
- Click, tap, Enter and Space each dispatch exactly one `buddy:floppy-requested` (`hotspot: "floppy"`, `input: "pointer"` / `"keyboard"`).
- Lift: both layers become visible in the same state change, then `selected`; the hit area follows the lifted disk. Return: `returning` → `resting`, both layers hidden.
- Three rapid clicks report three events but end in `selected` (mid-lift activations ignored). `release()` mid-lift goes to `returning` → `resting`; `lift()` while returning is ignored.
- Reduced motion: `0s` transitions; states switch immediately.
- Clicking the keyboard, telephone, power button, mug and storage cases never moves the floppy; clicking the floppy fires neither of the other events.
- Stage 1F/1G tests still pass on the extended harness; production `/nope` has no hotspot.

### 11.7 `npm test` (single run)

**66 passed, 1 failed, 0 skipped** (`1.6m`). Failure: `tests/stage1.spec.js:38`, at line `62` this run (`data-expression` expected `waking`, received `happy`). This is the known `runOpeningWake()` timer race, scheduled for Stage 1K; `stage1.spec.js` and `buddy.js` are untouched. All 30 hotspot tests (1F 10, 1G 9, 1H 11) and all 31 Stage 0 tests passed.

### 11.8 Boundary compliance

Locked artwork, `site/404.html`, `crt.css`, `buddy.*`, `routes.js`, `room-hotspots.js`, host pages, `preview.py`, `netlify.toml` and existing test files are unchanged. No floppy control is on the production page. Story, file names, sizes, 1,440 KB capacity, endings and `REASON.TXT` are untouched.
