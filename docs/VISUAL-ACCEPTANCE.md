# VISUAL-ACCEPTANCE.md — Reference Verification & Quality Gates

**Locked Reference:** `references/master-reference.png` (`1024 × 576`, `16:9`)  
**Scope:** Applies to every production milestone from **Stage 1B** through **Stage 1O.1** (and regression-checked in Stage 5).

---

## 1. Objective & Verification Methods

The website must look like `references/master-reference.png` has come to life. Verification combines automated geometric/pixel checks with mandatory human inspection:

1. **Same-Aspect Desktop Master Capture:** Capture rendered `site/404.html` at exact `1024 × 576` (1:1 reference scale) AND standard `16:9` desktop (`1920 × 1080`, `1280 × 720`) plus `1440 × 900`.
2. **Side-by-Side Comparison Plate:** Generate a paired comparison image (`master-reference.png` left/top vs live desktop render right/bottom) for direct human review.
3. **50% Transparent Overlay Alignment Check:** Blend the live `1024 × 576` render at 50% opacity directly over `references/master-reference.png` to expose even `1–2 px` drift in:
   - CRT glass aperture (`x: 376, y: 136, w: 298, h: 221`)
   - Sticky note overlap corner (`x: 651, y: 116, w: 71, h: 68`)
   - Extracted floppy disk (`x: 798, y: 447, w: 145, h: 83`)
   - Desk lamp bulb & power LED overlay (`(906, 126)` and `(672, 389)`)
4. **Bounding-Box & DOM Alignment Audit:** Assert via Playwright `getBoundingClientRect()` normalized against the stage container that live CRT and interactive hotspots stay within `±0.5%` of `references/asset-manifest.json` normalized bounds.
5. **Unchanged Static Region Pixel-Difference Analysis:** Compute MAE / PSNR / pixel diff specifically on the static room mask (excluding the live CRT glass interior `obj-08` and animated overlays) to confirm zero unintended blurring, tint shift, or cropping drift.
6. **Material, Texture & Lighting Inspection:** Visually inspect 100% crops of the CRT beige bezel, Evergreen mug, November 1995 calendar, Operator's Manual, flip clock `4:04`, keyboard, and floppy label to verify zero compression artifacts or synthetic replacements.
7. **Mandatory Human Visual Approval:** Similarity metrics inform technical QA only; **human visual sign-off is required** before advancing stages.

---

## 2. Explicit Scope of Unavoidable Visual Approximation

We must never falsely claim exact pixel equality where physical/interactive reality requires approximation:

1. **Live CRT Interior (`obj-08`, `obj-09`, `obj-10`):** Dynamic HTML/SVG face expressions, live requested URLs (`/pricng`, `/a/b/c`), route suggestion links, and accessible action buttons (`Return home`, `Stay and talk to Buddy`) intentionally differ from the static two-line text in the master image while preserving its exact green phosphor tone, scanline texture, and pixel-monitor Buddy identity.
2. **Reconstructed Hidden Surfaces (Method C):**
   - Cleaned dark CRT glass behind Buddy's static reference face/text (Stage 1B).
   - Reconstructed walnut woodgrain patch underneath the extracted `"Buddy v0.1"` floppy disk (Stage 1H).
   - Reconstructed CRT bezel corner underneath sticky note `obj-14` ONLY if the sticky note is later animated/peeled (Stage 1C).
   - Reconstructed telephone cradle underneath handset `obj-21` ONLY if handset-lift extraction is approved (Stage 1G).
3. **Responsive Portrait Mobile Reframing (`390px` & `360px`, Stage 1M):** Portrait phones cannot fit a `16:9` wide room at full width without making CRT text unreadable; mobile intentionally crops closer onto Buddy's CRT monitor and desk foreground using the real master textures.
4. **Non-16:9 Desktop Viewports (e.g., `1440 × 900` `16:10`):** Handled via clean dark cinema framing / subtle background extension matching the room's dark wall/desk edges without stretching or distorting aspect ratio.
5. **WebP Asset Compression:** Stage 1B achieved **true bit-exact lossless WebP (`VP8L` inside `VP8X`, `0` changed pixels vs `room-base-clean.png`, `619,602` bytes)** for `site/assets/artwork/room-base.webp`. Any future WebP asset must likewise preserve crisp text (`1995 NOVEMBER`, `EVERGREEN SYSTEMS`, `Buddy v0.1`) and fine textures without visible degradation.

---

## 3. Stage 1B Verification Gate (Clean CRT Base Plate)

- [x] `references/master-reference.png` SHA-256 unchanged (`CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`).
- [x] Programmatic pixel-difference audit on `references/analysis/room-base-clean.png`: `0` changed pixels outside `crt-edit-mask.png` (`max RGB diff = 0`), `0` changed pixels on sticky note, `0` changed pixels on outer CRT casing, `0` leaked green bloom pixels (`G - R >= 14`) outside mask.
- [x] Lossless WebP verification on `site/assets/artwork/room-base.webp`: RIFF/WEBP `VP8X` + `ICCP` + `VP8L`, `619,602` bytes, `0` decoded pixel delta vs `room-base-clean.png` (`max RGB diff = 0`), `0` decoded pixel delta outside mask vs `references/master-reference.png`.
- [x] Visual multi-zoom inspection passed (`100%`, `200%` CRT, `400%` sticky note + reflection corner, `3×`-gain dark glass check, `1920 × 1080`, `1440 × 810`).
- [x] Project owner reviewed Stage 1B and authorized proceeding to Stage 1C (`8654933`).

---

## 4. Stage 1C Verification Gate (Physical CRT Display, Curvature & Occlusion Layers)

- [x] `references/master-reference.png`, `references/analysis/room-base-clean.png`, and `site/assets/artwork/room-base.webp` SHA-256 hashes unchanged.
- [x] Curved CRT viewport clipped via exact normalized SVG `<clipPath>` matching all four curved glass edges and tucking behind the sticky note paper edge (`(653,115)->(655,146)->(658,172)`) — zero duplicate raster sticky note needed, zero bleed at 400% full-bleed flood zoom.
- [x] Live `1024 × 576` empty-screen browser render (`crt-empty-assembly.png`) vs `room-base-clean.png`: **`0` changed pixels**, **`max RGB diff = 0`**, **`MAE = 0.000000`**, **`0` sticky note/casing/static-room diffs**.
- [x] Zero normalized coordinate drift across `1024×576`, `1280×720`, `1440×810`, `1440×900` (letterboxed `16:9` at `top: 45px`), and `1920×1080`.
- [x] Power indicator 5 states (`normal`, `standby`, `off`, `error`, `restored`) verified at `6×` zoom: `normal` untouched, `off`/`standby`/`error` fully mask green spill with zero leak, zero rapid flashing, `prefers-reduced-motion: reduce` verified (`0s` transitions).
- [x] Physical control Button 2 keyboard `Tab` focus & `Enter` activation verified cleanly without overlapping CRT content.
- [x] Explicit human visual approval of Stage 1C granted before starting Stage 1D (stated in the Stage 1D instructions).

## 4a. Stage 1F Verification Gate (Keyboard Hotspot)

- [x] Locked artwork SHA-256 hashes unchanged.
- [x] Fresh unfocused `1024 × 576` harness render with the hotspot present: keyboard region `0 / 54,000` changed, full frame `0 / 589,824` changed vs `room-base-clean.png` (`max RGB diff 0`).
- [x] Hit polygon traces the keyboard silhouette and clears the manual, floppy and CRT power button; zero normalized drift at `1024×576`, `1280×720`, `1440×810`, `1440×900`, `1920×1080`.
- [x] One tab stop named "Open Buddy's terminal"; Enter, Space, click and tap dispatch `buddy:terminal-requested`; focus ring only on `:focus-visible`; `0s` transitions under reduced motion.
- [x] Explicit human visual approval of Stage 1F granted before starting Stage 1G (stated in the Stage 1G instructions).
- **Future requirement (final assembly):** provide a concise screen-reader environmental description of the room that mentions the flip clock frozen at `PM 4:04`.

## 4b. Stage 1G Verification Gate (Telephone Hotspot, Option 2)

- [x] Locked artwork SHA-256 hashes unchanged.
- [x] Fresh unfocused `1024 × 576` render with keyboard + telephone hotspots: `obj-20` `0 / 21,360`, `obj-21` `0 / 11,616`, `obj-22` `0 / 8,900`, full frame `0 / 589,824` changed (`max RGB diff 0`).
- [x] Telephone polygon covers body, handset and cord and clears the mug, floppy, keyboard, storage cases and power button; zero drift at 5 viewports.
- [x] One button "Inspect telephone connection"; focus order power → keyboard → telephone; Enter, Space, click and tap each fire one `buddy:connection-requested`; `0s` transitions under reduced motion.
- [x] Stage 1G reviewed and recommended for approval; project owner authorized starting Stage 1H (Stage 1H instructions). No separate explicit visual sign-off statement for 1G was given.

## 4c. Stage 1H Verification Gate (Floppy Extraction & Desk Patch)

- [x] Locked artwork SHA-256 hashes unchanged; resting room still renders the original baked floppy.
- [x] Fresh unfocused `1024 × 576` render: `0 / 589,824` changed; after 4 lift/return cycles: `0 / 589,824` changed.
- [x] Lifted state: `0` changed pixels outside the authorized box `784,424 170×124`.
- [x] Extracted floppy: original pixels only (0 opaque RGB changes after lossless WebP round trip), handwriting untouched, inspected over dark, light, original desk and patch.
- [x] One button "Select Buddy's backup disk"; focus alone does not select; click, tap, Enter and Space dispatch one `buddy:floppy-requested`; rapid activation cannot corrupt state; reduced motion switches immediately.
- [x] Desk patch accepted as adequate for the brief lift interaction (stated in the Stage 1I instructions).
- [x] Stage 1H reviewed and recommended for approval; project owner authorized starting Stage 1I (Stage 1I instructions). No separate explicit visual sign-off statement was given.

## 4d. Stage 1I Verification Gate (Lighting)

- [x] Locked artwork and Stage 1H assets: SHA-256 unchanged.
- [x] Warm fresh render `0 / 589,824` changed; warm again after all five moods, 4 lamp clicks, a floppy lift/return and a full CRT power cycle: `0 / 589,824`.
- [x] Dim, sterile, morning and silent captured at the same camera; silhouettes readable, no black-out, no new light source.
- [x] Live CRT text ≥ 11.77:1 against the glass in every mood; lamp focus ring ≥ 9.17:1 against its surround; letterbox untouched.
- [x] Lamp button "Toggle desk lamp" with `aria-pressed`; Enter/Space/click/tap; ≤ 2 toggles per second; reduced motion = instant.
- [x] Five lighting presets accepted (stated in the Stage 1J instructions).
- [x] Stage 1I reviewed and recommended for approval; project owner authorized starting Stage 1J (Stage 1J instructions). No separate explicit visual sign-off statement was given.

## 4e. Stage 1J Verification Gate (Static Environment)

- [x] Locked artwork and Stage 1H assets: SHA-256 unchanged; `room-base.webp` still lossless VP8L (not re-exported).
- [x] 17 static regions (wall, banner, photo, schematic, plant, shelving, CRT vents, sticky note, calendar, cases, manual, pen holder, desk, foreground, CRT logo, both chassis): `0` changed px in every comparison, CRT-cleaning mask excluded only where authorized.
- [x] Fresh warm 1024×576 render vs `room-base-clean.png`: `0 / 589,824`.
- [x] Calendar 1995 · NOVEMBER · circled 30 intact; foreground blur and photographic softness preserved (no sharpening).
- [x] Environment description recorded for Stage 1L.
- [x] Stage 1J reviewed and recommended for approval; project owner authorized starting Stage 1K (Stage 1K instructions). No separate explicit visual sign-off statement was given.

## 4f. Stage 1K Verification Gate (Buddy)

- [x] Locked artwork and floppy assets unchanged; no environment, lighting-preset or CRT-geometry change.
- [x] Canonical happy face traced from the master: lit-pixel bounds 443..584 × 172..263 vs master 444..585 × 172..264; 99.4% of master lit pixels within 1 px.
- [x] Eight expressions share one head and coordinate system; corrupted is static (no flashing).
- [x] Opening text is live DOM (VT323): headline ≥ 12.26:1, prompt ≥ 9.71:1 on the glass in warm, dim and sterile.
- [x] Outside the live CRT viewport: `0` changed px; sticky-note paper `0` changed px; reset returns to the identical opening frame.
- [x] Wake race fixed and proven (deterministic test fails on the old code, passes now; 10× repeats clean).
- [x] Buddy's character, expressions, phosphor appearance and typography accepted for production integration (stated in the Stage 1L instructions).
- [x] Stage 1K visually reviewed and recommended for approval; project owner authorized starting Stage 1L (Stage 1L instructions). No separate explicit sign-off statement was given.

## 4g. Stage 1L Verification Gate (Production Assembly)

- [x] `/pricng` returns 404 and shows the photographic room, the live Buddy, the CRT text, the pricing suggestion, Home and Stay-and-talk at once.
- [x] Native 1024×576 stage vs `room-base-clean.png`: `0` changed px outside the live CRT viewport; sticky-note paper `0`; resting floppy `0`; power button and lamp at their master coordinates.
- [x] Undistorted 16:9 room at 1024×576, 1280×720, 1440×810, 1440×900, 1920×1080, with the readout fully visible below and never over the artwork.
- [x] Lamp toggles warm/dim; monitor standby/restore; deferred hotspots hidden and inert; no-JS page readable with Home and the directory; interim 360/390 px layout readable.
- [x] Stage 1L reviewed and recommended for approval (stated in the Stage 1M instructions).
- [x] Project owner authorized starting Stage 1M (Stage 1M instructions). No separate explicit sign-off statement was given.

## 4h. Stage 1M Verification Gate (Mobile Camera)

- [x] Same production room image; locked artwork and floppy assets unchanged; no mobile-only artwork.
- [x] One camera crop (`316,84 416×416`) applied to both stages; CRT glass and Buddy keep master geometry inside the shot at 10 phone/tablet/landscape sizes (tested).
- [x] CRT `h1` ≥ 20 CSS px, prompt ≥ 14, readout dialogue 16, path 14; every mobile target ≥ 44×44; no horizontal overflow from 320 px up.
- [x] Mobile Desk lamp / Monitor controls share state, events and `aria-pressed` with the physical controls across resizes; physical hotspots leave the tab order on mobile.
- [x] Desktop composition unchanged apart from a 1 px larger readout (regression plate).
- [x] Mobile composition reviewed and accepted (stated in the Stage 1M.1 instructions); final Stage 1M approval pending the desktop correction below.
- [ ] Explicit human visual approval of Stage 1M granted before starting Stage 1N.

## 4i. Stage 1M.1 Verification Gate (Full-Bleed Desktop Camera)

- [x] Root cause confirmed (contain fit inside a scene shortened by the readout: 235 px bars per side at 1917×918).
- [x] Cover-style camera shared by both stages; essential band (x 262–983, y 98–532) never cropped; room never stretched.
- [x] 0 px side bars at 1024×576, 1280×720, 1366×768, 1440×900, 1536×864, 1917×918, 1920×1080 and 2560×1440. Capped short/wide windows (1366×650, 1920×900, 2560×1080) are centred, with the blurred room-image extension at the sides (≤ 6% of the width).
- [x] Readout fully visible with no page scroll on desktop; Home is the second Tab stop; lamp, monitor and dialogue work at 1917×918.
- [x] Mobile camera unchanged (Stage 1M tests pass).
- [x] Stage 1N inspected the actual 1917×918 Edge content area. [Capture](../references/analysis/stage1n/laptop-1917x918.png).

---

## 5. Pass / Fail Acceptance Gate (Stage 1N)

- [x] All six artwork SHA-256 values match the manifest. [Hashes](../references/analysis/stage1n/artwork-checksums.json).
- [x] Static room regions match the master at 1:1 scale outside the CRT viewport. [Pixel comparison](../references/analysis/stage1n/pixel-comparison.json).
- [x] The live CRT and sticky-note occlusion line up at `1024 × 576` with zero changed pixels on the paper polygon. Buddy's silhouette, eyes and sparkle ticks align visually. [Master comparison and overlay](../references/analysis/stage1n/master-vs-production.png).
- [x] Independent production audit covered 10 desktop and 7 emulated mobile sizes, 200% page zoom, keyboard, reduced motion, shared controls and no-JS recovery. Direct local GET/HEAD checks preserve 200 and genuine 404 statuses. [Full audit](STAGE1-FINAL-AUDIT.md).
- [x] Final full suite passed 135/135. Selected regressions passed 130/130 across ten runs each. [Test output](../references/analysis/stage1n/test-results.txt).
- [ ] Owner freeze sign-off on the Stage 1N result.

## 6. Stage 1O unified CRT

- [x] The old external desktop greeting and navigation strip have been superseded. [Before and after](../references/analysis/stage1o/old-vs-new.png).
- [x] Opening, all three approved intro lines, genuine recovery links, directory and visible keyboard focus fit the curved glass on desktop. [CRT at 1917×918](../references/analysis/stage1o/laptop-1917x918.png), [Pricing detail](../references/analysis/stage1o/pricing-in-glass.png), [keyboard focus](../references/analysis/stage1o/keyboard-focus.png).
- [x] The mobile close-up and room alignment survive the layout change. The single panel keeps Home and the matched destination on the initial 320px and 360px screens. [320px](../references/analysis/stage1o/320x568.png), [360px](../references/analysis/stage1o/360x740.png), [390px](../references/analysis/stage1o/390x844.png).
- [x] Standby blanks the glass and offers real recovery. Restoration resumes the selected beat. [Standby](../references/analysis/stage1o/standby.png), [restored](../references/analysis/stage1o/restored.png).
- [x] Headed Edge at 200% page zoom and with JavaScript disabled retained genuine route recovery. [200% zoom](../references/analysis/stage1o/zoom-200.png), [static fallback](../references/analysis/stage1o/javascript-disabled.png).
- [ ] Owner visual approval of Stage 1O and authorization to start Stage 2.

## 7. Stage 1O.1 character-first CRT

- [x] The face leads the opening, and the visible choices fit the curved glass. [CRT comparison](../references/analysis/stage1o1/before-after.png), [laptop opening](../references/analysis/stage1o1/laptop-1917x918.png), [unknown route](../references/analysis/stage1o1/unknown-route.png).
- [x] Conversation shows the current beat. The real directory and pathname are available in secondary recovery. [Conversation](../references/analysis/stage1o1/conversation.png), [Readable view](../references/analysis/stage1o1/readable-view.png), [standby](../references/analysis/stage1o1/standby.png).
- [x] Touch, zoom, keyboard and static recovery retain their place in the existing layout. [360px](../references/analysis/stage1o1/360x740.png), [390px](../references/analysis/stage1o1/390x844.png), [QA](QA-REPORT.md#20-stage-1o1-character-first-crt).
- [ ] Owner visual approval and separate Stage 2 authorization.
