# HANDOFF.md — Stage 1C -> Stage 1D

**Last Completed Stage:** Stage 1C — Physical CRT Display, Glass Curvature & Occlusion Layers *(Awaiting Human Visual Approval)*  
**Next Stage:** **Stage 1D — Coffee Cup & Evergreen Branding**  
**Human Approval Required Before Starting Stage 1D:** **YES**

---

## 1. Stage 1C Production & Verification Deliverables

- **Reusable Production Stylesheet:**
  - [`site/assets/css/crt.css`](../site/assets/css/crt.css) — Locked `16:9` shared-transform stage (`.crt-stage-viewport` / `.crt-stage`), curved CRT display clip region (`.crt-screen-clip` / `.crt-screen-viewport`), subtle active-only glass integration overlay (`.crt-glass-overlay`), 5-state masked power indicator (`.crt-power-led`: `normal`, `standby`, `off`, `error`, `restored`), accessible center physical pushbutton (`.crt-hw-btn--power`), and full `prefers-reduced-motion: reduce` support.
- **Isolated Development-Only Verification Harness (Outside `site/`):**
  - [`tests/fixtures/stage1c-crt-harness.html`](../tests/fixtures/stage1c-crt-harness.html) — Demonstrates empty screen, alignment grid, temporary green phosphor test content, sticky-note flood occlusion stress-test, 5 power LED states, keyboard `Tab`/`Enter` button focus, and reduced motion. Never deployed to `site/`.
- **Visual Verification Plates (`references/analysis/stage1c/`, Outside `site/`):**
  - [`crt-aperture-annotated.png`](../references/analysis/stage1c/crt-aperture-annotated.png) — Exact curved CRT clip contour, safe inset, sticky-note polygon, power LED bay, and 3 physical buttons.
  - [`crt-empty-assembly.png`](../references/analysis/stage1c/crt-empty-assembly.png) — `1024 × 576` empty resting assembly (`0` changed pixels vs `room-base-clean.png`).
  - [`crt-green-test-content.png`](../references/analysis/stage1c/crt-green-test-content.png) — Live curved CRT assembly with temporary green phosphor test signal.
  - [`crt-sticky-occlusion-closeup.png`](../references/analysis/stage1c/crt-sticky-occlusion-closeup.png) — `400%` zoom sticky-note occlusion check under full-bleed bright green flood.
  - [`crt-power-led-comparison.png`](../references/analysis/stage1c/crt-power-led-comparison.png) — `6×` zoom comparison of all 5 power LED states + keyboard `Tab` focus on Button 2.
  - [`desktop-alignment-matrix.png`](../references/analysis/stage1c/desktop-alignment-matrix.png) — 5-viewport desktop scaling matrix (`1024×576`, `1280×720`, `1440×810`, `1440×900`, `1920×1080`).
  - [`master-side-by-side.png`](../references/analysis/stage1c/master-side-by-side.png) — Stacked comparison of locked master reference vs live Stage 1C assembly.
  - [`static-region-difference.png`](../references/analysis/stage1c/static-region-difference.png) — `20×` amplified pixel-difference map proving `0` changed pixels across all `589,824` pixels.

---

## 2. Key Technical Decisions Locked in Stage 1C (`ADR-013`)

1. **Sticky Note Occlusion:** Preserved 100% directly inside `site/assets/artwork/room-base.webp` via curved SVG `<clipPath id="crt-glass-clip">` tucking behind the sticky note's exact left paper edge (`(655,146)->(658,172)`). `site/assets/objects/sticky-note.webp` was intentionally NOT extracted because zero-duplication clipping avoids edge fringing and double shadows.
2. **CRT Glass & Reflections:** Stage 1B's preserved dark phosphor glass, scanlines, 8px grid, micro-grain, and warm upper-right lamp reflection serve as the primary glass material. No duplicate `crt-reflection.png` was created; `.crt-glass-overlay` activates subtly only when `[data-crt-active="true"]`.
3. **Physical Controls:** High-zoom inspection identified 3 physical keys (`y: 396..406`): Button 2 (center, `665..678`) is implemented as a real semantic `<button>` with invisible resting state and crisp `:focus-visible` ring; Buttons 1 (`655..664`) and 3 (`679..691`) remain purely decorative. Mobile/touch `>= 44×44px` control alternative is deferred to Stage 1M.

---

## 3. Preserved Baseline & Automated Tests

- **Untouched Assets:** `references/master-reference.png`, `references/analysis/room-base-clean.png`, and `site/assets/artwork/room-base.webp` retain exact Stage 1A/1B SHA-256 hashes.
- **Stage 0 Foundation Tests:** **31 / 31 passing** (`tests/http.spec.js` 20/20, `tests/routes.spec.js` 11/11).
- **Superseded Pre-1A `tests/stage1.spec.js`:** **5 / 6 passed, 1 failed** — known intermittent `runOpeningWake()` timer race at `tests/stage1.spec.js:63` in untouched pre-1A `site/assets/js/buddy.js` (to be replaced cleanly in Stage 1K).

---

## 4. Next Action Required

- **Await explicit human visual approval** of Stage 1C (`site/assets/css/crt.css`, `tests/fixtures/stage1c-crt-harness.html`, and the 8 plates in `references/analysis/stage1c/`).
- Only after approval, proceed to **Stage 1D — Coffee Cup & Evergreen Branding**.
