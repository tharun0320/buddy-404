# QA-REPORT.md — Stage 1C–1O.1 Verification Evidence

> Stage 1D results are in section 7, 1E in section 8, 1F in section 9, 1G in section 10, 1H in section 11, 1I in section 12, 1J in section 13, 1K in section 14, 1L in section 15, 1M in section 16, 1M.1 in section 17. Sections 1–6 are the unchanged Stage 1C record.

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

---

## 12. Stage 1I — Desk Lamp, Cinematic Lighting & Shadow System

**Baseline:** `79b5afb4b30163c5685689e50464e903cbe7a7f1` (Stage 1H — reviewed and recommended for approval; desk patch accepted; owner authorized Stage 1I)
**Tools:** Playwright `1.65.1`, headless Microsoft Edge, section 7 decoder. Script: `references/analysis/stage1i/stage1i-verify.mjs` (starts `preview.py` on port 4050).

### 12.1 Checksums (before and after)

The four locked files match section 7.1, and the Stage 1H assets are unchanged: `floppy-disk.webp` `1210A9A0…583DEC`, `desk-patch-floppy.webp` `A69E83A5…25D922`.

### 12.2 Lamp

- `obj-23` `827,0 197×285` (z 70) and `obj-24` `830,114 152×32` (z 72) match the manifest. Bulb origin `906,126` confirmed: warm bulb mean `#F9EED0`.
- Hotspot polygon (4× trace of shade, rim and lower neck; arm and calendar excluded): `826,117 833,104 843,81 862,58 884,46 889,40 948,40 954,48 972,74 980,104 983,137 978,143 930,145 884,137 842,126 829,120`, box `826,40 158×106`.

### 12.3 Pixel audit (1024×576, debug badge hidden)

| State | Changed / 589,824 | Max RGB diff | Mean RGB (warm 63,36,17) | Bulb mean (warm 249,238,208) |
| :--- | ---: | ---: | :--- | :--- |
| Warm, fresh, unfocused | `0` | `0` | 63,36,17 | 249,238,208 |
| Dim | 589,777 | 181 | 35,22,11 | 80,66,52 |
| Sterile | 589,822 | 116 | 33,25,19 | 190,193,188 |
| Morning | 589,824 | 30 | 73,43,21 | 252,248,218 |
| Silent | 589,824 | 173 | 26,23,21 | 116,114,113 |
| **Restored warm** (after all 5 moods, 4 lamp clicks, a floppy lift/return, a full 5-state CRT power cycle, reset, blur) | **`0`** | **`0`** | — | — |

Non-warm changes are intentional grades. `setMood('neon')` throws `RangeError` and leaves the state unchanged.

### 12.4 Readability, focus and layering

- Live CRT text (`#96E27E`) vs the glass: warm 12.27, dim 11.85, sterile 12.93, silent 12.56, morning 11.77 :1. CRT content sits above the grade (z 17), so the text itself is never dimmed.
- Lamp focus ring (`#FFE29A`) vs surround (lower of wall/shade): warm 12.81, dim 15.53, sterile 14.60, morning 9.17, silent 14.70 :1. All other focus rings are also above the grade (z 30).
- Floppy, desk patch and floppy shadow are graded by the same filter as the room (test asserts identical computed filter). The lifted floppy darkens with its surroundings (`lighting-details-plate.png`).
- The overlays have `pointer-events: none`; every hotspot and the power button still work under `silent`.
- Letterbox at 1440×900 in dim: 57,600 bar pixels checked, 0 not `#080503`.
- Visual review: dim reads as a quieter, lamp-down room with a faint green CRT spill; sterile drains amber to a neutral-cool cast (not blue, not sci-fi); morning is a gentle golden lift without overexposure; silent is muted and dark with readable silhouettes. These are colour-grade approximations, not physical relighting: baked highlights such as the bulb and reflections are scaled and tinted, never re-lit.

### 12.5 Responsive

Lamp box `0.806641, 0.069444, 0.154297, 0.184028` and polygon at all five viewports (dim), with keyboard, telephone, floppy and power button unchanged; `0` console errors.

### 12.6 Bug found and fixed during the stage

If the browser resolved styles before `lighting.css` arrived, the overlays started at opacity 1 and then faded out over 650 ms, a load-time flash. Fades are now enabled only after window load plus one frame (`data-lighting-ready`). A test asserts the default overlays are exactly `0`.

### 12.7 `npm test`

Three full runs were made (the first two exposed test-load issues):

1. **79 passed, 2 failed:**
   - `routes.spec.js:136` — `page.goto` 30 s timeout on the preview server.
   - `stage1i` rapid-click test — five real clicks took more than 500 ms under load. Fixed by firing them in one task.
2. **79 passed, 2 failed:**
   - `routes.spec.js:136` and `stage1.spec.js:102` — both `page.goto` 30 s timeouts on the preview server.
   - Server connection aborts rose from 12 (Stage 1H) to 30+ as the new tests added parallel harness loads. Both pass when run alone. The five Stage 1I viewport tests were merged into one page that resizes in place.
3. **76 passed, 1 failed, 0 skipped** (`1.8m`, 6 workers, 12 aborts). Failure: `tests/stage1.spec.js:38` (line 63, `.expr-asleep` hidden) — the known `runOpeningWake()` race, scheduled for Stage 1K and untouched.

No existing test was skipped or weakened. Runs 1–2 show that the shared single-process `preview.py` (unchanged, out of scope) is sensitive to heavy parallel page loads; this is recorded as a known limitation.

### 12.8 Boundary compliance

No changes to locked artwork, Stage 1H assets, `site/404.html`, `crt.css`, `buddy.*`, `routes.js`, `room-hotspots.js`, `floppy.js`, host pages, `preview.py`, `netlify.toml` or existing test files. `lighting.css` raises `.crt-screen-clip` to z 17 by override (clip geometry unchanged). No story, Evergreen UI or Buddy expression work.

---

## 13. Stage 1J — Static Environment Preservation & Quality Audit

**Baseline:** `7c004ec33567e352eb384b6067b7dc5c968c5619` (Stage 1I — reviewed and recommended for approval; presets accepted; owner authorized Stage 1J)
**Method:** section 7 decoder. One fresh warm, unfocused capture of the shared harness at 1024×576 (lighting warm, lamp on, floppy resting, focus on `<body>`) and one dim capture. The Stage 1B CRT-cleaning mask `crt-edit-mask.png` is excluded only from master-vs-clean. Script: `references/analysis/stage1j/stage1j-verify.mjs` (preview on port 4051).

### 13.1 Checksums

Locked files match section 7.1; the Stage 1H assets match section 12.1. `room-base.webp` chunks are `VP8X:10 ICCP:456 VP8L:619100` (lossless), and it was not re-exported.

### 13.2 Static regions (manifest bounds, unchanged)

| Region | Compared px | Master vs clean (outside CRT mask) | Clean vs WebP | WebP vs warm render | Dim / warm luminance |
| :--- | ---: | ---: | ---: | ---: | ---: |
| `obj-01` wall `0,0 1024×420` | 430,080 | 0 (45,464 mask px excluded) | 0 | 0 | 0.589 |
| `obj-02` banner | 29,854 | 0 | 0 | 0 | 0.512 |
| `obj-03` photo | 13,685 | 0 | 0 | 0 | 0.591 |
| `obj-04` schematic | 18,018 | 0 | 0 | 0 | 0.591 |
| `obj-05` plant | 82,044 | 0 | 0 | 0 | 0.591 |
| `obj-06` shelving | 39,592 | 0 | 0 | 0 | 0.591 |
| `obj-11` CRT vents | 2,700 | 0 | 0 | 0 | 0.596 |
| `obj-14` sticky note | 4,828 | 0 | 0 | 0 | 0.531 |
| `obj-25` calendar | 22,518 | 0 | 0 | 0 | 0.439 |
| `obj-28` storage cases | 7,425 | 0 | 0 | 0 | 0.591 |
| `obj-29` manual | 37,440 | 0 | 0 | 0 | 0.591 |
| `obj-30` pen holder | 11,008 | 0 | 0 | 0 | 0.590 |
| `obj-31` desk `0,400 1024×176` | 180,224 | 0 | 0 | 0 | 0.591 |
| `obj-32` foreground | 57,344 | 0 | 0 | 0 | 0.591 |
| `obj-33` CRT logo | 2,484 | 0 | 0 | 0 | 0.591 |
| `obj-34` left chassis | 13,516 | 0 | 0 | 0 | 0.590 |
| `obj-35` right chassis | 6,232 | 0 | 0 | 0 | 0.575 |

All maximum RGB differences are `0`. The broad wall and desk boxes overlap other objects; the desk box also covers the floppy, which is baked at rest, so its `0` confirms the Stage 1H layers are hidden in warm.

### 13.3 Full frame

Master vs clean outside the CRT mask: `0 / 544,360`. Inside the mask, 44,152 of 45,464 px changed, matching the Stage 1B record exactly. Clean vs WebP `0 / 589,824`. Clean vs fresh warm render `0 / 589,824`. `0` console errors.

### 13.4 Image quality (visual, `environment-comparison-plate.png`)

Plant, banner, calendar (1995 · NOVEMBER · red circled 30), schematic, manual (Evergreen logo, Operator's Manual title), pen holder, storage cases and desk are identical between master and production at native scale. The softness and foreground depth-of-field blur are the master's own and were not sharpened. There are no compression artifacts: the asset is lossless and decodes bit-exactly.

### 13.5 Lighting consistency

All audited objects are part of `.crt-room-base`, so each mood grades them with one filter. In dim, every region falls to 0.44–0.60 of its warm luminance, darker near the lamp because of the dim shade's radial falloff. Warm is unchanged (13.3). No object-specific filter was added and the presets were not changed.

### 13.6 Accessibility description (for Stage 1L)

"An old computer rests on a wooden desk beneath a warm lamp. A November 1995 calendar hangs on the wall, and a flip clock is frozen at 4:04 PM. A telephone, keyboard and a floppy disk labelled Buddy v0.1 surround the monitor." It is recorded in the manifest as `environmentDescription`; decorative objects get no tab stops.

### 13.7 `npm test -- --workers=2`

**77 passed, 0 failed, 0 skipped** (`45.8s`, 2 workers, 0 server connection aborts). The `runOpeningWake()` race happened not to fire on this run. It is **not fixed**, and Stage 1K must repair it. No test was changed, skipped or weakened, and no timeout was raised.

### 13.8 Boundary compliance

Only documentation, the manifest and `references/analysis/stage1j/` changed. No artwork, runtime code, lighting presets, floppy assets, hotspots or tests were modified.

---

## 14. Stage 1K — Buddy's Live Character & Programmable CRT Display

**Baseline:** `1389caa6655231fc70799d2fbdfa53892fa30de3` (Stage 1J — reviewed and recommended for approval; environment finished; owner authorized Stage 1K)
**Tools:** Playwright `1.65.1` (including `page.clock`), headless Microsoft Edge, section 7 decoder. Evidence script: `references/analysis/stage1k/stage1k-verify.mjs` (preview on port 4053).

### 14.1 Checksums

Locked files (section 7.1) and Stage 1H assets (section 12.1) are unchanged.

### 14.2 Face geometry (traced at 7×, master px)

Head: stepped outline x 471–585, y 189–264, 2–3 px strokes. Eyes 5×20 @ 501,212 and 5×21 @ 552,212. Smile: stepped curve x 512–545, y 240–249. Sparkles 464,172→471,184; 448,180→463,191; 443–459 × 197–201. SVG viewBox `440,168 148×100`, rendered at exactly 440,168 148×100 at 1024, 1280, 1440×900 and 1920 (normalized, ≤0.01 px).

Lit-pixel comparison of the happy face vs the master (green-dominant bright pixels): master bounds 444–585 × 172–264, render 443–584 × 172–263. **99.4%** of the master's 1,233 lit pixels lie within 1 px of a rendered lit pixel. IoU is 0.673 because the rendered strokes are crisper and slightly fuller (1,631 px) than the soft, bloomed original. See `buddy-face-comparison.png` (original | live | 50% overlay).

### 14.3 Live opening display and preservation

- Headline `404: DON'T SAVE ME` in VT323 (OFL, self-hosted): measured 418–638 × 276–305 vs master 418–637 × 280–298. Prompt `> The page you're looking for isn't here.` + block cursor from x 402.
- Outside the live CRT viewport (`378,137 292×217`): **0** changed px vs `room-base-clean.png` for the opening, dialogue and corrupted states. Sticky-note paper (Stage 1C polygon): **0** changed px. The changed pixels inside the viewport are the live content plus the existing active-only glass overlay.
- `reset()` (with lighting reset) returns to a frame identical to the opening (0 px).
- Contrast on the glass: warm headline 12.26 / prompt 9.71; dim 12.27 / 9.72; sterile 12.94 / 10.25 (:1).
- `0` console errors. The live display is an intentional approximation of the luminous artwork; no pixel-equality claim is made inside the CRT.

### 14.4 Wake-timer race

- **Root cause (verified in code):** the old `createBuddyController.setExpression()`, exposed as `window.BUDDY_STAGE1.setExpression`, did not clear the `runOpeningWake()` timers. When a test (or any caller) set an expression within ~820 ms of load, the 280 ms callback re-applied `waking` (line 63: `.expr-asleep` hidden) or the 820 ms callback applied the target (line 62: `happy` instead of `neutral`). The inner blink timeout was also untracked.
- **Repair:**
  - There is one expression state. Every explicit `setExpression` increments a generation token and clears the wake-timer bucket, and every scheduled expression callback checks the token it was created under.
  - All timers live in one `Set`, which `reset()` and `destroy()` clear.
  - Duplicate `initBuddy` calls on the same face return the same instance.
  - Under reduced motion, states apply immediately.
  - No delay was lengthened.
- **Deterministic proof:** `tests/stage1k.spec.js` pauses the Playwright clock before navigating, so the wake timers are scheduled but cannot fire. The test then sets an expression and advances time. Against the pre-1K `buddy.js` it fails with exactly `Expected "neutral" / Received "happy"` and `Expected "asleep" / Received "waking"`; with the fix it passes.
- **Repeats:** `npx playwright test tests/stage1.spec.js tests/stage1k.spec.js --repeat-each=10 --workers=2` gave **150 passed / 0 failed**, including the formerly flaky expression test 10/10.

### 14.5 Behaviour covered by `tests/stage1k.spec.js` (9 tests)

- Canonical happy face at master placement.
- Exactly one visible group per expression for all 8; invalid names throw `RangeError`.
- Wake timeline at 280 / 820 ms; sleep during a wake; rapid changes (the last one wins); glitch restore, and a newer command beating the restore.
- `reset` and `destroy` cancel all timers (0 pending); re-initialization after destroy works; duplicate init returns the same controller.
- Dialogue:
  - a replaced line resolves `replaced` and is never announced;
  - the completed line is announced once;
  - `stopSpeaking()` completes instantly;
  - hostile text stays literal (no `<img>`, no script).
- Reduced motion: immediate wake and text, no mouth, blink or cursor animation.
- The keyboard hotspot and CRT power button still work with Buddy on screen; the display has `pointer-events: none`.

### 14.6 `npm test -- --workers=2`

**86 passed, 0 failed, 0 skipped** (24.6 s, 0 server aborts). This includes the Stage 0 contracts (HTTP 404, route suggestions for `/pricng`, `/abut`, `/contat`, no invented suggestion for `/a/b/c`, safe path display, JS-disabled Home) and the legacy `stage1.spec.js`, now passing reliably.

### 14.7 Accessibility

- The face SVG is `aria-hidden`; meaning lives in the dialogue text.
- The opening headline is an `h1`.
- Dialogue updates use `textContent`; one polite announcement per completed line; no per-character announcements.
- Home is visible and usable before any animation finishes (regression test with a paused clock).
- No flashing: the corrupted face is static and the cursor blinks at about 0.9 Hz.
- Reduced motion is honoured.

### 14.8 Boundary compliance

`site/404.html`, `main.js`, `routes.js`, `i18n.js`, lighting, floppy and hotspot modules, host pages, `preview.py`, `netlify.toml`, artwork and existing tests are unchanged. No Stage 2 story, Evergreen attack, games, `REASON.TXT` or endings.

---

## 15. Stage 1L — Production Desktop Assembly (`site/404.html`)

**Baseline:** `497c09fb172d5fd4a9706ed894db9803e4f3696b` (Stage 1K — reviewed and recommended for approval; owner authorized Stage 1L)
**Evidence:** the real production page served by `preview.py`. Script: `references/analysis/stage1l/stage1l-verify.mjs` (port 4055). No harness screenshots are used.

### 15.1 Checksums

Locked files (§7.1) and Stage 1H assets (§12.1) are unchanged.

### 15.2 HTTP (raw fetch, redirects not followed)

| Path | GET | HEAD | Location | `404: DON'T SAVE ME` in body |
| :--- | :---: | :---: | :---: | :---: |
| `/`, `/about/`, `/pricing/`, `/contact/` | 200 | 200 | none | (host pages) |
| `/pricng`, `/nope`, `/a/b/c`, `/some/unknown/deep/path` | 404 | 404 | none | yes |
| `/%E0%A4%A` (malformed), `/%3Cimg…%3E` (XSS), `/longsegment-…` ×40 | 404 | 404 | none | yes |

All 20 page assets return 200 with the correct MIME type: CSS `text/css`, JS `application/javascript`, WebP `image/webp`, SVG `image/svg+xml`, fonts `font/woff2`.

### 15.3 Scene preservation at native scale

The viewport was sized so the stage renders at exactly 1024×576, then compared with `room-base-clean.png`:

- **0** changed px outside the live CRT viewport (`378,137 292×217`), max diff 0;
- **0** on the sticky-note paper;
- **0** in the resting floppy region;
- 33,637 px inside the viewport (live Buddy, text and the active glass overlay).

At the native stage, the power button sits at `665,396 13×10` and the lamp polygon box at `826,40 157×105`; the floppy object is at `797,447 147×81` and resting.

### 15.4 Desktop layout

| Viewport | Stage (x, y, w, h) | Readout (top, height) |
| :--- | :--- | :--- |
| 1024×576 | 79, 0, 867×487 | 487, 89 |
| 1280×720 | 63, 0, 1154×649 | 649, 71 |
| 1440×810 | 84, 0, 1272×716 | 716, 94 |
| 1440×900 | 4, 0, 1432×806 | 806, 94 |
| 1920×1080 | 84, 0, 1752×986 | 986, 94 |

Every viewport shows a 16:9 stage, the control stage exactly overlaying it, the readout fully visible below and never over the artwork, no horizontal or vertical overflow, and 0 console errors (the document's own 404 log excluded).

### 15.5 Behaviour (`tests/stage1l.spec.js`, 14 tests; plates in `production-states.png`)

- **Opening:** the live Stage 1K face (8 expression groups) replaces the static fallback. Only one `h1`; `initBuddy` on the face returns `window.BUDDY_STAGE1` (one controller). Buddy is happy on `/pricng` (pricing suggestion) and curious on `/a/b/c` (honest fallback, no suggestion).
- **Focus:** skip link, then Home on the 2nd Tab. The power button and lamp are reachable; the terminal, telephone and floppy triggers are absent from the accessibility tree, and the shared dispatcher ignores them even on programmatic `click()`.
- **Stay and talk:** a click while typing completes the line with no event; each advance dispatches exactly one `buddy:stay-requested { step, requestedPath }`; the completed line is announced once; Home stays visible; the `h1` remains.
- **Lamp:** warm → dim, `aria-pressed` false, one `buddy:lamp-requested`.
- **Monitor:** standby sets the LED to `standby`, fades the display, puts Buddy to sleep and keeps recovery visible; restore sets the LED to `normal` and wakes Buddy (happy). Lighting is unaffected.
- **Reduced motion:** immediate face and dialogue.
- **No JS:** 404 status, `h1`, static face, fallback note, Home and the About/Pricing/Contact links work; JS-only controls are hidden.
- **Interim mobile (390/360):** no overflow, readable 26 px title, 44 px buttons.

### 15.6 Tests changed (selectors only, behaviour kept)

- `tests/stage1.spec.js`:
  - The asset list swaps the deleted code-first SVGs (`keyboard.svg`, `mouse.svg`, `floppies.svg`) for the current page assets: room, static face, `buddy-face.js`, `buddy-dialogue.js`, `buddy-display.css`. Coverage grows.
  - The opening-dialogue assertion now reads "Let me find you a real way home." from `.buddy-greeting-lead` (the readout) and additionally asserts the CRT prompt shows the reference line.
- `tests/stage1f.spec.js` "production 404 page has no terminal hotspot yet": the old check that no hotspot element exists (now false, because the lamp ships) became three checks: the keyboard trigger is hidden, absent from the accessibility tree, and dispatches nothing on a programmatic click. The original intent is kept.

### 15.7 `npm test -- --workers=2`

- **Run 1:** 99 passed, 1 failed. The failure was the `stage1f` production assertion above (the page now has 4 hotspot elements).
- **Run 2:** 99 passed, 1 failed. The updated test exposed that a hidden hotspot could still dispatch on a programmatic `click()`. Fixed in `room-hotspots.js` by ignoring `hidden` buttons.
- **Run 3:** **100 passed, 0 failed, 0 skipped** (27.7 s, 2 workers, 0 server aborts).

### 15.8 Wake-race and integration repeats

`npx playwright test tests/stage1.spec.js tests/stage1k.spec.js tests/stage1l.spec.js --repeat-each=10 --workers=2` gave **290 passed / 0 failed**, both before and after the hidden-hotspot fix.

### 15.9 Known limitations

- Interim mobile shows the room as a small illustration (CRT text not legible at that size) with all essential information in the readout; Stage 1M art-directs portrait.
- At 1024×576 the readout takes 89 px, so the room renders at 867×487. The 16:9 room is never cropped or stretched.
- During the conversation the CRT headline steps aside visually so longer approved lines fit; it remains the page `h1`.
- Intro beat 2 mentions a "28.8k modem", while Option 2 shows no modem on the desk; the approved wording was kept and flagged for the story owner.
- The harness file name still says "keyboard".

---

## 16. Stage 1M — Cinematic Mobile Composition

**Baseline:** `746227c20bef518a8ca0171ed4afb3c79538a4c3` (Stage 1L — reviewed and recommended for approval; owner authorized Stage 1M)
**Evidence:** the real production page (`stage1m-verify.mjs`, preview on port 4057). No harness.

### 16.1 Checksums

Locked files (§7.1) and Stage 1H assets (§12.1) are unchanged. The mobile layout loads the same `room-base.webp`; there is no second artwork.

### 16.2 Camera

- **Crop:** `316,84 416×416` master px. It holds the whole casing (326–718 × 98–430), the curved glass, the sticky note, and the top of the keyboard and desk.
- **Scale:** 0.769 CSS px per master px at 320 wide, 0.9375 at 390, 1.846 at 768×1024. At 844×390 the shot is height-limited to 390×390 and centred.
- **One formula for both stages.** Tests confirm, at all 10 required sizes (320×568, 360×740, 360×800, 375×667, 390×844, 393×852, 412×915, 430×932, 768×1024, 844×390):
  - the stage scale and offset match the crop;
  - the control stage overlays the scene stage within 0.1 px;
  - the CRT glass normalizes to `378,137 292×217` and the face to `440,168 148×100`;
  - the glass stays fully inside the shot.

### 16.3 Typography and readout

- **CRT text:** the `h1` is ≥ 20 CSS px (22 at 320, 27 at 390); the prompt is ≥ 14 px.
- **Readout text:** greeting and dialogue 16 px; path 14 px; suggestion 16 px with a 44 px target and its description.
- **Readout order:** Return home → Stay and talk → `BUDDY>` → `PATH>` + suggestion → Desk lamp / Monitor → `DIR>`. This is also the focus order, with Home on the 2nd Tab.
- **Talk mode on mobile:** the line is shown whole in the readout, replacing the greeting rather than repeating it, while the CRT keeps the headline.
- **Desktop:** readout 13 px up to 1366 px wide (was 12) and 14 px above; the suggestion is a bordered phosphor link; the room stays 16:9 and dominant (`desktop-regression-1024.png`).

### 16.4 Controls

- **Lamp:** the Desk lamp control dispatches one `buddy:lamp-requested` through `room-hotspots.js` and the lighting controller. Both lamp buttons share `aria-pressed`, and the visible state is ON/OFF text.
- **Monitor:** the Monitor control uses the same `setMonitor` as the physical button. Both share `aria-pressed`, and the visible state is ON/STANDBY.
- **Resizes:** state survives 390 → 1280 → 390, and the physical controls show and change the same state.
- **Tab order on mobile:** the physical hotspots are removed from the tab order; the Tab sequence contains `lamp` and `monitor` but no physical control.
- **Deferred controls:** terminal, telephone and floppy room controls exist hidden and inert, with no accessible button.

### 16.5 Behaviour across layouts

- A conversation started at 390×844 keeps its line, step, single controller and single face through 844×390, 1280×720 and 360×740 (no re-initialization, no duplicate events).
- Long and malformed paths at 320 px cause no overflow.
- Reduced motion shows the line immediately.
- No JS at 360 px: 404, the close-up with the static face, `h1`, Home and directory, with JS-only controls hidden.
- 0 console errors and 0 failed assets at every size.

### 16.6 HTTP

`/`, `/about/`, `/pricing/` and `/contact/` return 200; `/pricng`, `/abut`, `/contat`, `/nope` and `/a/b/c` return 404. All for GET and HEAD, with no `Location` header.

### 16.7 Tests

- **New:** `tests/stage1m.spec.js` (17 tests).
- **Updated:** `tests/stage1l.spec.js`.
  - The mobile title check now targets the readable CRT `h1` (the duplicate readout title was removed).
  - The desktop power-button geometry and no-JS checks select the physical `.crt-hw-btn--power`, since `[data-monitor-power]` now also matches the mobile control. The no-JS check also covers the hidden mobile controls.
  - The first Stage 1M run failed 6 of these Stage 1L tests for exactly that selector reason; after the update they pass.
- `npm test -- --workers=2`: **117 passed, 0 failed, 0 skipped** (27.0 s, 0 server aborts).
- Repeats:
  - wake-race and expression tests (`stage1` + `stage1k`), ×10: **80/80**;
  - resize, orientation and shared-state tests (`stage1m`), ×10: **20/20**.

### 16.8 Known limitations

- The close-up crops the clock, plant, lamp and telephone by design. The lamp's light is still visible as room lighting.
- Safe-area insets are padded with `env()`, but the page does not opt into `viewport-fit=cover`, so on notched phones the browser keeps content inside the safe area.
- Real-device testing was not done here (Playwright emulation in Edge only).
- The harness file name still says "keyboard".

---

## 17. Stage 1M.1 — Full-Bleed Desktop Camera Correction

**Baseline:** `bca8c194899e56121a9836a8492bcf34aabe0bac` (Stage 1M; mobile accepted, desktop correction requested)
**Evidence:** the real production page via `references/analysis/stage1m1/capture.mjs` (before and after) and `plate.mjs`.

### 17.1 Root cause (measured)

`.scene > .crt-stage { width: min(100cqw, 100cqh × 16/9) }` contained the 16:9 room inside a scene shortened by the readout (97–104 px). At 1917×918 the scene was 1917×814, so the room was 1447 px wide, leaving **235 px black bars per side**. The owner saw about 259/256 in their own browser viewport.

### 17.2 Fix

The desktop now uses a cover-style camera (ADR-024):
- one scale `--s` and clamped offsets shared by both stages;
- an essential band (x 262–983, y 98–532) that is never cropped;
- a blurred room-image extension at the sides only when a cap applies;
- a gradient hand-off into the readout.

Mobile is unchanged. All six artwork checksums are unchanged.

### 17.3 Measurements (`/pricng`, full page)

| Viewport | Side bars before (px) | Side bars after (px) | Stage after (w×h @ x, y) | Scene | Readout h | Page scroll |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1917x918 | 235.1 / 235.1 | 0 / 0 | 1917×1078.3 @ (0, -182.3) | 1917×814.8 | 103.2 | no |
| 1366x768 | 87.8 / 87.8 | 0 / 0 | 1366×768.4 @ (0, -84.9) | 1366×670.6 | 97.4 | no |
| 1366x650 | — | 31 / 31.1 | 1303.9×733.4 @ (31, -124.8) | 1366×552.6 | 97.4 | no |
| 1440x900 | 12.6 / 12.6 | 0 / 0 | 1440×810 @ (0, -13.2) | 1440×796.8 | 103.2 | no |
| 1920x1080 | 92.6 / 92.6 | 0 / 0 | 1920×1080 @ (0, -102.2) | 1920×976.8 | 103.2 | no |
| 1920x900 | — | 20 / 20 | 1880×1057.5 @ (20, -179.9) | 1920×796.8 | 103.2 | no |
| 2560x1080 | 412.6 / 412.6 | 127.6 / 127.7 | 2304.7×1296.4 @ (127.6, -220.6) | 2560×976.8 | 103.2 | no |
| 2560x1440 | — | 0 / 0 | 2560×1440 @ (0, -103.2) | 2560×1336.8 | 103.2 | no |
| 1024x576 | — | 0 / 0 | 1024×576 @ (0, -75.7) | 1024×478.6 | 97.4 | no |
| 1280x720 | — | 0 / 0 | 1280×720 @ (0, -82.4) | 1280×622.6 | 97.4 | no |
| 1536x864 | — | 0 / 0 | 1536×864 @ (0, -92.1) | 1536×760.8 | 103.2 | no |
| 390x844 | 0 / 0 | 0 / 0 | 960×540 @ (-296.3, -78.8) | 390×390 | 501.4 | yes (mobile) |
| 844x390 | — | 0 / 0 | 960×540 @ (-69.3, -78.8) | 390×390 | 394.2 | yes (mobile) |
| 320x568 | — | 0 / 0 | 787.7×443.1 @ (-243.1, -64.6) | 320×320 | 581 | yes (mobile) |
| 360x740 | — | 0 / 0 | 886.1×498.5 @ (-273.5, -72.7) | 360×360 | 572.6 | yes (mobile) |
| 768x1024 | — | 0 / 0 | 1890.5×1063.4 @ (-583.4, -155.1) | 768×768 | 394.2 | yes (mobile) |

### 17.4 Tests

- **New:** `tests/stage1m1.spec.js` (13 tests). For every required desktop size: no bars (or a centred, capped room with the extension), the band in shot, both stages identical, the power button and lamp at their master coordinates, the readout visible and no scroll. Also: lamp, monitor and Home focus at 1917×918; dialogue, lighting and a single controller through a resize chain across the desktop, capped and mobile cameras.
- **Updated** (intent kept, contain-fit geometry replaced):
  - `tests/stage1l.spec.js`: "readout below the stage" became "readout below the visible scene", and "room ≥ 80% width" now measures the visible room.
  - `tests/stage1m.spec.js`: "stage.left ≥ 0" became "the room covers the full width at desktop scale".
- The first run of the new spec failed one test of my own: a focus check ran after a click had moved focus. Fixed by reloading before the check.
- `npm test -- --workers=2`: **130 passed, 0 failed, 0 skipped** (30.4 s, 0 server aborts).
- Repeats (×10, 2 workers): wake/expression **80/80**; resize/orientation/shared state **30/30**.

### 17.5 Known limitations

- On desktop the top of the wall and banner, part of the lamp shade above y 98, and the far foreground are cropped by design.
- Under the capped fallback the blurred side extensions only approximate the mood grades.
- Real-browser inspection on the owner's laptop is still needed: emulation can't reproduce their browser chrome height exactly.

## 18. Stage 1N independent acceptance audit

- The final status is conditional on explicit owner freeze sign-off. The technical gate passed locally. [Full audit](STAGE1-FINAL-AUDIT.md).
- Six manifest hashes matched. At 1:1 master scale, decoded RGB was identical outside the live CRT viewport and on the sticky-note paper polygon. [Artwork and pixel evidence](../references/analysis/stage1n/artwork-checksums.json), [comparison](../references/analysis/stage1n/master-vs-production.png).
- Real local GET and HEAD checks passed for the four genuine host routes, six missing routes, malformed encodings, an 8,192-character segment and encoded markup. Nested assets loaded with the expected MIME types. [HTTP evidence](../references/analysis/stage1n/http.json).
- Ten desktop viewports, seven emulated mobile viewports, a headed laptop capture at 1917×918 and actual 200% Edge zoom were checked. The matched recovery link moved from y641–709 to y495–562 at 320×568 and from y681–749 to y535–602 at 360×740. [Viewport metrics](../references/analysis/stage1n/viewports.json), [headed metrics](../references/analysis/stage1n/headed-browser.json).
- Repairs cover the narrow first screen, standby error context, the first mobile dialogue live-region update and reduced-motion changes during wake. Five new regression cases failed before the repairs and passed after. [Regression tests](../tests/stage1n.spec.js).
- Baseline full suite 130/130. Final full suite **135/135**. Selected character, wake, resize and shared-state tests, ten repetitions apiece, **130/130**. [Raw Playwright output](../references/analysis/stage1n/test-results.txt).
- Public Netlify status, actual phones and assistive-technology speech remain unverified.

## 19. Stage 1O unified CRT

**Ready for visual approval.** Stage 1O was authorized against `0d6a698`. The previous interface remained available in the baseline capture. The final screenshots show recovery, choices and dialogue in the CRT. Default desktop recovery keeps a 30 px exterior dock for Readable view and standby. The opening photo gained 73 CSS px at 1917×918. [Before and after](../references/analysis/stage1o/old-vs-new.png).

- **Local HTTP.** Verified 74 direct responses with redirects disabled. All four host pages and 23 assets returned 200 for GET and HEAD. Ten missing paths returned 404 for both methods, and every missing GET body matched `site/404.html`. Cases included the three typos, unknown shallow and nested paths, two malformed encodings, an 8,192-character segment and encoded literal markup. Stage 1O made no deployment or HTTP server changes. [HTTP and browser measurements](../references/analysis/stage1o/browser-and-http.json).
- **Visual and layout.** Inspected nine specified desktop and seven specified touch-emulated viewport sizes. The visual and hotspot cameras remained aligned and the aperture remained at master `378,137 292×217`. All six opening terminal targets received pointer hits in each desktop view. At 320×568 and 360×740, Home and the full Pricing link were inside the opening viewport. Readable view and browser zoom share the one terminal panel. [Native laptop](../references/analysis/stage1o/laptop-1917x918.png), [CRT detail](../references/analysis/stage1o/pricing-in-glass.png), [200% zoom](../references/analysis/stage1o/zoom-200.png).
- **Conversation and power.** Reviewed all three verbatim introductory beats. During typing, Finish line completes the active text before the next choice appears. The conversation remained current across orientation, Readable view, standby and a 40-step resize with focus on Home. Standby disables the glass controls, sleeps Buddy, sets the amber LED, and presents a genuine 404 and recovery outside. Standard desktop standby preserves the physical switch coordinates. Power restores the prior expression and text. [Beat 1](../references/analysis/stage1o/conversation-1.png), [beat 2](../references/analysis/stage1o/conversation-2.png), [beat 3](../references/analysis/stage1o/conversation-3.png), [standby](../references/analysis/stage1o/standby.png), [restoration](../references/analysis/stage1o/restored.png).
- **Accessibility.** Observed the native heading, links, buttons and directory in the Chromium accessibility tree. Keyboard skip, Home focus, visible indicators and focus retention passed. Touch layouts used 44×44 CSS px minimum targets. Reduced motion, atomic completed dialogue, long pathname display, four blocked modules and JavaScript-disabled recovery retained coverage. No unexpected console errors or failed production assets were observed. [Keyboard focus](../references/analysis/stage1o/keyboard-focus.png), [script-disabled fallback](../references/analysis/stage1o/javascript-disabled.png).
- **Artwork.** All six locked hashes matched before and after. The art, clip path, sticky-note occlusion and camera formulas carry forward. [SHA-256 values](../references/analysis/stage1o/artwork-before-after.json).
- **Automated checks.** Baseline full suite **135 passed**. Final `npm test -- --workers=2` **145 passed, 0 failed, 0 skipped**. Sixteen character, wake, resize, power and conversation cases repeated ten times **160 passed, 0 failed, 0 skipped**. Eight focused Stage 1O tests were added. Two additional camera cases preserve coverage of framing with the smaller dock. Existing production assertions were migrated from the old readout to the active mount. [Raw Playwright output](../references/analysis/stage1o/test-results.txt).
- **Limits.** Short landscape at 844×390 needs vertical scrolling to reach touch recovery. Extreme pathnames are abbreviated in the glass, and Readable view wraps the 120-character display value. Verification used desktop and emulated Edge. Actual phones, other engines, screen-reader speech and public hosting remain unverified.

## 20. Stage 1O.1 character-first CRT

- Stage 1O baseline `f1a58b3` passed **145 tests**. Final `npm test -- --workers=2` passed **146 tests**, with zero failures or skips. The extra regression covers keyboard disclosure and focus recovery on resize. Existing assertions now verify the relocated directory and keep the route, conversation, power and fallback coverage. [Playwright output](../references/analysis/stage1o1/test-results.txt).
- The desktop face grew from 114 to 138 master pixels wide, about 21%. The master uses 148 pixels. The 1917×918 before-and-after comparison found zero changed pixels outside the CRT viewport. The six locked SHA-256 values matched before and after. [Comparison](../references/analysis/stage1o1/before-after.png), [laptop](../references/analysis/stage1o1/laptop-1917x918.png), [hashes](../references/analysis/stage1o1/artwork.json).
- Verified 13 viewports, 40 resize steps, keyboard focus, actual 200% Edge zoom, single Home and document heading in the accessibility tree, and 44 px minimum touch targets. At 320×568 and 360×740 the whole Pricing link ends at 424 and 464 CSS px respectively. Short landscape at 844×390 retains the full close-up and needs vertical scrolling to reach the controls. [Browser measurements](../references/analysis/stage1o1/browser-and-http.json), [keyboard focus](../references/analysis/stage1o1/keyboard-focus.png), [zoom](../references/analysis/stage1o1/zoom-200.png).
- Direct local GET and HEAD returned 200 for four real pages and 23 assets, and 404 for nine missing paths. No tested request redirected. The three typo suggestions stayed genuine, and the unknown shallow and deep routes offered no invented match. Static and blocked-module recovery kept Home and the real directory available. [HTTP evidence](../references/analysis/stage1o1/browser-and-http.json), [static fallback](../references/analysis/stage1o1/javascript-disabled.png).
- The approved three beats fit the desktop CRT, retain Finish line, and return from standby without resetting. The default standby dock preserves the physical switch coordinates. Actual phones, other browsers, screen-reader speech and public hosting remain unverified. [Conversation](../references/analysis/stage1o1/conversation.png), [standby](../references/analysis/stage1o1/standby.png).

## 21. Stage 2 story, Evergreen takeover and decision

- **Baseline.** `b131aff`: `npm test -- --workers=2` **146 passed**.
- **Final.** `npm test -- --workers=2` **163 passed, 0 failed, 0 skipped** (17 new in `tests/stage2.spec.js`). The Stage 2 file repeated 3× before the keyboard case was added: **51/51**. [Raw output](../references/analysis/stage2/test-results.txt).
- **Covered by tests** (fake clock; reduced motion unless stated): immediate recovery and 10 idle minutes without opt-in; one-beat consent plus 5 idle minutes; Home and return show a normal opening with empty storage; the trace boundary at exactly `traceComplete - 1 ms` and `traceComplete`; the 1.2 s pause after a late trace; full scene order, lighting and LED; the fake pricing contradiction (`FREE PLAN` / `$49/month`), no links inside the fake card, a 10-minute inspection that does not advance, keyboard activation of the fake control with focus handed on and the URL unchanged; no fetch, XHR or document requests and no foreign hosts during the story; the log shows arrival and trace times but not the intervention time; no `REASON.TXT`, `CONTINUE?` or `[Y/N]` text; the decision guard; genuine Home from the decision (200); `/nope` gets a fictional result and no suggestion; an encoded markup path stays inert; standby and hidden tab pause and re-arm; double activation with the typewriter never skips; resizing through 360, 320, 390, 1917 and 1366 keeps one state, one card, 44 px controls, at least 16 px card text and no horizontal overflow; Readable view; reduced motion; reset; blocked `story.js`; JavaScript disabled; a keyboard-only walk through every scene that never focuses Home.
- **Screenshots** (production page, Edge, `references/analysis/stage2/`): `01-opening`, `02-conversation`, `03a-cut-off-line`, `03-disturbance`, `04-evergreen`, `05-fabricated` (also `1917x918`, `1920x1080`, `05b-fabricated-nope`), `06-warning`, `07-removal-log`, `07b-removal-buddy`, `08-confession`, `09-decision` (also laptop and 1920), `10-rescue-ready`, `11-mobile-{320,360,390}-{conversation,fabricated,decision}`, `12-reduced-motion-*`. Script: `stage2-capture.mjs`.
- **HTTP.** Direct GET and HEAD: `/pricng`, `/nope` and `/a/b/c` 404; `/`, `/pricing/`, `/assets/js/story.js` and `/assets/css/story.css` 200 with the expected MIME types. [Evidence](../references/analysis/stage2/http.txt).
- **Artwork.** All six locked SHA-256 values unchanged. [Hashes](../references/analysis/stage2/artwork-sha256.txt).
- **Photosensitivity.** No flashing effects. Scene changes are single steady fades (900 ms or less), and the glass can switch dark↔light at most twice per second. This is a design measure, not a formal flash analysis.
- **Limits.** Emulated Edge only; no real phones, other engines or screen-reader speech. Inside the glass at 1366×768 the Evergreen card's secondary text is 10–12 CSS px; Readable view gives 13–17 px. No automated contrast or axe audit was run in this stage. Full WCAG conformance is not claimed.

## 22. Stage 3 rescue, REASON.TXT and endings

- **Baseline.** `f9dc84e`: **163 passed**. Six locked artwork SHA-256 values checked before work.
- **Final.** `npm test -- --workers=2` **187 passed, 0 failed, 0 skipped**: 4 pure-logic tests (`tests/stage3-logic.spec.js`, all 64 combinations) and 20 browser tests (`tests/stage3.spec.js`). Two Stage 2 assertions that treated `rescue-ready` as the last screen now expect its new "What do we do?" choice; nothing was skipped. [Raw output](../references/analysis/stage3/test-results.txt).
- **Covered.** Floppy hotspot only in the rescue beat, pointer and keyboard event payloads, lift state, mobile room control; empty, 1,040, 1,440 and 1,520 KB states, no silent deselection, optional personality with warning; previews with arrival time and no pathname, Buddy reacts only on preview, focus return; triple WRITE activation → one commit; copy progress, no downloads, no time-based advance; REASON.TXT text, `intervention = arrival - 1 s`, real trace time after a standby delay, no input for Y, 30 minutes unread; Endings B, C, D (lighting, LED, face, silence, genuine 404 line, Home and real suggestion, stored record); Ending A only from a real-link departure during the attack, never from opening→warning, reload or Ctrl-click; a committed backup is not overwritten by leaving; returning B, C (and A in the departure test); replay and `?fresh` preserve unrelated keys and strip only `fresh`; invalid and blocked storage; standby keeps the selection and settles the copy; 360/320/390/1917 resizing keeps the selection, 44 px targets, ≥ 20 px utility text, no horizontal overflow; keyboard-only opening → Ending B; blocked `backup.js` / `rescue-cards.js`.
- **Screenshots** (`references/analysis/stage3/`, production page, Edge, 1917×918 unless named): `01-buddy-asks-for-floppy`, `02-floppy-selected-utility`, `03-file-preview`, `04-valid-selection`, `05-overflow`, `06-missing-personality`, `07-backup-progress`, `08-reason-txt`, `09-ending-b`, `10-ending-c`, `11-ending-d`, `12-ending-a-returning`, `13-returning-{b,c,d}`, `14-utility-1366`, `15-mobile-{360,390}-{floppy,utility-overflow,reason,ending-b}`. Script: `stage3-capture.mjs`.
- **HTTP.** GET and HEAD: four real pages 200; `/pricng`, `/pricng?fresh`, `/nope`, `/a/b/c` 404 with no redirect; new assets 200. [Evidence](../references/analysis/stage3/http.txt).
- **Artwork.** Six SHA-256 values unchanged. [Hashes](../references/analysis/stage3/artwork-sha256.txt).
- **Limits.** Emulated Edge only; no real phones, other engines or screen-reader speech; no axe or contrast tooling run. On mobile the physical floppy is offered by both the room control and the CRT action (two controls for one event, by brief). Ending A is seen on the next visit, not before navigation. Full WCAG conformance is not claimed.

## 23. Stage 4 sound, terminal, languages and side quests

- **Baseline.** `3b1408f`: **187 passed**; six artwork hashes checked before work.
- **Final.** `npm test -- --workers=2` **204 passed, 0 failed, 0 skipped** (17 new in `tests/stage4.spec.js`). [Raw output](../references/analysis/stage4/test-results.txt).
- **Existing tests updated, not weakened.** Stage 1F/1L/1M assertions that the keyboard hotspot and Terminal control must stay hidden "until Stage 4" now assert they ship (the telephone and floppy still stay hidden at the opening). Two Stage 3 assertions now accept the added `log`/`revealed` fields and the new Ending A text. `stage1o` "focused Home and dialogue" was intermittently failing on the Stage 3 baseline too (1 of 8 with Stage 4 stashed): it checked the dialogue mount before the media-query re-mount; it now polls for that state (12/12 after).
- **Covered.** No `AudioContext` constructed before opt-in (wrapped constructor count 0 → 1); running context, hum on; ten toggles keep one context; mute → suspended, no sources, no hum, cues refused; duplicate cue suppression; reload starts muted; missing Web Audio → disabled card, story playable. Terminal: hotspot and mobile control, all five commands, case-insensitivity, unknown and markup input inert (no element, no script), no REASON.TXT before it is read and listed after, Escape/Close focus return, story state unchanged, trace paused 120 s behind the panel and resumed 1.2 s after close, not offered during the attack, RESET BUDDY NO/YES keeps unrelated keys and sound off, mobile 44 px keys, one panel across 1366/390/320. Languages: ta and hi at 1917/360/320 with translated Home, prompt, story note and suggestion, element `lang` set and `<html lang="en">` kept, no control or page overflow, genuine navigation; a `ta-IN` browser starts in Tamil and switches back. Interrupted revelation: refresh after WRITE BACKUP → *Read REASON.TXT* with the original times → *Replay story*; reading in-session marks it read. Telephone: only during rescue/backup, idle desk phone vs Evergreen line, button disconnect, focus and story unchanged, Ending B still by the frozen rule. Standby closes a panel. Blocked `audio.js`, `side-quests.js`, `i18n.js` → static recovery.
- **Screenshots** (`references/analysis/stage4/`): sound card, terminal (1917, 360, 390), Tamil and Hindi recovery (1917, 360, 390), telephone inspection and disconnection, unread and recovered REASON.TXT, mobile rescue controls, and the story at 1917 (fabricated page, REASON.TXT, Ending C).
- **HTTP.** GET/HEAD: four real pages 200; `/pricng`, `/pricng?fresh`, `/nope`, `/a/b/c` 404; new modules 200 as JavaScript. [Evidence](../references/analysis/stage4/http.txt). **Artwork:** six hashes unchanged ([hashes](../references/analysis/stage4/artwork-sha256.txt)).
- **Limits.** Sound verified by Web Audio state, not by listening in a real speaker test; loudness is a design estimate. Tamil/Hindi glyphs depend on system fonts and are unreviewed drafts. Emulated Edge only; no real phones or screen-reader speech; no axe/contrast tooling. Defragmentation not built.

## 24. Stage 4.1 The Director’s Cut

The director-approved screenplay was implemented and inspected in four groups. [Exact script and transitions](FINAL-SCREENPLAY.md).

| Group | Focused verification |
| --- | --- |
| A · 01–04 | Real Home and dynamic suggestion at launch, exact dialogue with three explicit beats, no idle takeover, and a single waiting status after acknowledgment. |
| B · 05–10 | One Evergreen recovery with a readable simulation notice, genuine Pricing separate from the local fictional action, one warning, one decommission notice and one confession. Brightness transitions stay guarded. Home is a real choice at decision. |
| C · 11–15 | Telephone hotspot and in-panel action, local disconnect and skip, six damaged blocks among 36, keyboard repair and repeat-click protection, both short and complete paths, physical floppy lift, single mobile disk action and backup capacity. |
| D · 16–17 | Log timing and silence, eligible Ending A on revisit, B restores recognition, C restores Buddy without recognition, D lists the actual saved files and remains silent. Refresh, replay, recovered log and terminal reset use the existing saved record. |

### Production evidence

- The [storyboard](../references/analysis/stage4-directors-cut/README.md) contains 23 full desktop frames at 1917×918, three native CRT contact sheets and nine mobile views at 360×740 and 390×844. Codex inspected the production captures and played the actual runtime with Playwright and Microsoft Edge.
- A separate normal-motion run from `/pricng?fresh` reached Ending D after all three games and a real-time trace. It recorded zero page errors and zero fetch/XHR requests. The full desktop and mobile captures used controlled timing and reduced motion.
- Compact glass testing found clipped Home and action controls during memory repair, backup with omitted personality, and REASON.TXT. The compact rules were corrected and the hit targets checked at 960×560, 1024×576, 1366×768 and 1917×918. A 1024×576 regression checks the important controls against the actual curved clip. Mobile checks include 44 px memory targets, narrow-width overflow and a single floppy action.
- Normal-motion playback found that `Help Buddy` could appear before its guard expired. The action is ready after natural line completion. The guard still applies to repeated activation after Finish line and on entry with reduced motion.

### Routing and artwork

Direct local GET and HEAD checks returned 200 for `/`, `/about/`, `/pricing/` and `/contact/`. `/pricng?fresh`, `/a/b/c`, `/evergreen/`, `/backup/` and `/ending/` returned genuine 404 with no redirect. The missing GETs served Buddy’s production document.

| Locked file | Verified SHA-256 |
| --- | --- |
| references/master-reference.png | CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E |
| references/master-reference-source.jpg | C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5 |
| references/analysis/room-base-clean.png | D455D9220BD5C52E80E6A2A06B1C23191CEA14BE65C804973B8B2E876D34110C |
| site/assets/artwork/room-base.webp | 47AC6E00EF13860490AD5AD796A72A2113696D470CD9E395C78637F53E2ED9C4 |
| site/assets/objects/floppy-disk.webp | 1210A9A083224FAAB3DF967A83E3FB89219FFDC4B70D4B62E74AA2024B583DEC |
| site/assets/artwork/desk-patch-floppy.webp | A69E83A5B87398ED9C6CE028809C9537C80BA3B37B47B7C28F74C2AE7B25D922 |

### Automated coverage

The `23d247b` baseline ran `npm test -- --workers=2` with **204 passed**. The Director’s Cut run of the same command finished with **212 passed**. The final suite includes all 64 backup combinations and regression coverage for real recovery, typewriter and rapid activation, monitor/terminal/hidden-tab pauses, cancellation, persistence, audio opt-in, multilingual recovery, reduced motion, keyboard and responsive controls, JavaScript-free recovery and failed modules.

Stage 4.1 evidence is agent-driven. Independent accessibility and performance audits, physical phones, real-speaker listening, native-language review and public deployment remain outside this verification.

## 25. Stage 5 final release audit

The local release candidate passed after repairing terminal scrollback focus and restoring silent defaults on replay. The baseline was 212 passing tests. The isolated full candidate run passed 213. The focused story and system run passed 67. Direct HTTP checks passed 104 requests. Twenty rendered axe scans found zero violations after repairs. One concurrent run encountered a timing failure in the pre-existing floppy harness, which passed five isolated repeats and the isolated full suite. [Final audit and release instructions](STAGE5-FINAL-AUDIT.md).

## 26. Stage 5.1 final title refinement

- **Scope.** Updated the CRT opening `<h1>` in `site/404.html` from `404: DON'T SAVE ME` to `404: NOT FOUND` and the HTML `<title>` to `404 – Not Found` (consistent across the entire 404 experience, including games and endings). Updated public-facing project title references in `README.md`, `package.json`, `site/index.html`, `site/about/index.html`, `site/pricing/index.html`, `site/contact/index.html`, `site/assets/css/buddy.css`, `AGENTS.md`, `docs/FINAL-SCREENPLAY.md` (Screen 01 only), `docs/ARCHITECTURE.md`, `docs/STORY.md`, `docs/DESIGN.md`, and `docs/CONCEPT.md`. Preserved Screen 10 dialogue (`"You should go home now. The real pages still work. Don't save me."`), historical development records, and dev harnesses.
- **Verification.** `npm test -- --workers=2` passed **213 passed, 0 failed, 0 skipped** with updated heading assertions and new `document.title` (`404 – Not Found`) assertions across opening, dialogue, takeover, telephone, memory repair, backup, `REASON.TXT`, and endings. Direct GET and HEAD checks (16 requests) confirmed `200` on real host routes and genuine `404` without redirect on `/pricng`, `/nope`, `/a/b/c`, and `/some/unknown/deep/path`. All six locked artwork SHA-256 hashes matched the Stage 5 manifest. Visual inspection of [desktop opening](../references/analysis/stage5-1/desktop-opening.png) (`1366×768`) and [mobile opening](../references/analysis/stage5-1/mobile-opening.png) (`390×844`) confirmed VT323 font, `#96e27e` green phosphor colour, scanlines, glow, centering, Buddy's face, and zero horizontal overflow.

## 27. Stage 5.2 multilingual visual parity and localization

- **Root cause.** `site/assets/js/main.js` forced `inGlass = on && terminalFits.matches && !readable && locale === 'en'`, pushing Tamil and Hindi recovery/dialogue out of the CRT into `.safety`, expanding row 2, shrinking the room, and showing an English-only story notice. `buddy-dialogue.js` sliced UTF-16 code units instead of grapheme clusters, and `story.js` / `rescue-cards.js` / `side-quests.js` / CSS pseudo-elements contained hardcoded English text.
- **Implementation.** Removed the `locale === 'en'` gate so all three locales share the identical desktop CRT and `30 px` bottom dock while keeping Readable view independent. Expanded `site/assets/js/i18n.js` to 187 synchronized keys across `en`, `ta`, and `hi` (zero missing keys, placeholder parity verified, English-only notice removed, technical identifiers preserved). Bundled self-hosted SIL OFL 1.1 `Noto Sans Tamil` (`400`/`600`, `14.5 KB` + `15.6 KB`) and `Noto Sans Devanagari` (`400`/`600`, `50.4 KB` + `53.7 KB`) WOFF2 subsets loaded on-demand via `unicode-range` (`0` extra font bytes on English; `+14.2 KiB` on Tamil opening; `+49.2 KiB` on Hindi opening). Made `buddy-dialogue.js` grapheme-cluster-safe via `Intl.Segmenter` and implemented in-place live language switching across dialogue, Evergreen takeover, telephone, memory repair, backup selection/preview, copy progress, `REASON.TXT`, all four endings, and terminal without resetting state.
- **Verification.** `npm test -- --workers=2` passed **230 passed, 0 failed, 0 skipped** (including 17 new tests in `tests/stage5-2-i18n.spec.js`). Exact `0.0 px` room, CRT, and Buddy face geometry parity verified across all 7 required viewports (`1024×576`, `1366×768`, `1917×918`, `1920×1080`, `320×568`, `360×740`, `390×844`) with zero horizontal overflow and zero CRT hit-target clipping. **27 rendered `axe-core` 4.14.1 scans** across EN, TA, and HI returned **0 violations**. All six locked artwork SHA-256 checksums matched unchanged. Visually inspected all 11 side-by-side comparison plates in [Stage 5.2 evidence](../references/analysis/stage5-language-parity/README.md).
- **Limits.** Tamil and Hindi dialogue translations are AI-assisted drafts and still require native-speaker review before public sign-off.

## 28. Stage 5.3 cinematic sound design and real hardware audio

- **Implementation.** Added `18` optimized mono MP3 recordings (`78,994 B` / `77.1 KiB` total) in `site/assets/audio/` from directly downloadable CC0 1.0 OpenGameArt sources (keyboard keystrokes, Amiga 600 floppy drive, light switches, electronic device hum, CRT static, mechanical switches/clicks — without bypassing Freesound login). Extended `site/assets/js/audio.js` into a hybrid single-`AudioContext` controller with lazy, deduplicated decoding, synthesized fallbacks, grapheme-paced dialogue typing (`buddy-dialogue.js`), repeat/paste-safe terminal typing (`side-quests.js`), Evergreen contrast ambience, memory repair chimes, and strict silence on `REASON.TXT`, Ending A, and Ending D. Full per-file provenance recorded in `docs/SOUND-DESIGN.md` and `CREDITS.md`.
- **Verification.** `npm test -- --workers=2` passed **237 passed, 0 failed, 0 skipped** (including 7 new tests in `tests/stage5-3-audio.spec.js`). Verified across Microsoft Edge (12/12 core samples decoded, `ambientMode: "sample"`), Firefox (12/12 core samples decoded, `ambientMode: "sample"`), and WebKit (graceful `unavailable` fallback, `0` errors). Confirmed `0` initial audio bytes loaded while sound is OFF, genuine HTTP `404` responses intact, and all `6/6` locked artwork SHA-256 checksums unchanged.
- **Limits.** Subjective headphone and speaker listening review could not be performed in a headless environment and remains pending human review.

## 29. Stage 5.4 mobile interface polish

- **Implementation.** Replaced the stacked mobile hardware/settings rows with a single compact horizontal hardware toolbar (`Lamp`, `Monitor`, `Terminal`, `Settings`) featuring monochrome 16×16 SVG icons, small labels, `ON`/`OFF`/`STANDBY` status pills, and `>= 44×44 px` targets in `site/404.html`, `site/assets/css/buddy.css`, `site/assets/css/story.css`, `site/assets/js/main.js`, and `site/assets/js/i18n.js`. Moved secondary mobile controls (`Buddy Sound Card`, `Language`, `Readable view`, and `Directory and page details`) into an in-flow collapsible Settings panel (`#mobile-settings`) collapsed by default with `Close` button and `Escape` focus restoration. Desktop uses `display: contents` on `.mobile-settings` and keeps the `30 px` bottom-right bar completely unchanged.
- **Verification.** `npm test -- --workers=2` passed **245 passed, 0 failed, 0 skipped** (including 8 new tests in `tests/stage5-4-mobile.spec.js` across `320×568`, `360×740`, `390×844`, `430×932`, `768×1024`, `844×390`, mid-game state preservation, and desktop invariance). **9 rendered mobile `axe-core` 4.14.1 scans** across Opening (EN/TA/HI), Settings open, Terminal, Memory Repair, Floppy Backup, `REASON.TXT`, and Ending B returned **0 violations**. Genuine HTTP `404` responses and all `6/6` locked artwork SHA-256 hashes matched unchanged. Before/after evidence saved in [Stage 5.4 mobile evidence](../references/analysis/stage5-4-mobile/README.md).
