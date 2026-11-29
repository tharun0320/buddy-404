# HANDOFF.md — Stage 1N -> Stage 2

**Latest completed work:** Stage 1N independent acceptance audit, based on `6fde34beb477bb6a068da10f45a56945cca9b610`.

**Verdict:** STAGE 1N CONDITIONALLY PASSED — REMAINING BLOCKERS DOCUMENTED

- The owner authorized Stage 1N and accepted the established scene composition. Final Stage 1 freeze sign-off and separate Stage 2 authorization are pending.
- All six artwork hashes matched. Local GET and HEAD returned 200 for the four real pages and 404 without redirects for shallow and deep missing routes. The final suite passed 135/135, and selected regression repeats passed 130/130.
- Stage 1N put mobile route recovery ahead of the greeting, preserved visible error context in standby, kept the dialogue live region mounted and fixed the wake target on a reduced-motion preference change.
- [Audit report](STAGE1-FINAL-AUDIT.md), [native laptop capture](../references/analysis/stage1n/laptop-1917x918.png), [360px capture](../references/analysis/stage1n/360x740.png), [evidence](../references/analysis/stage1n/).

**Next stage after approval:** Stage 2 owns explicit opt-in, the fabricated destination inside `404.html`, Evergreen takeover and the first decision. Reuse the existing `buddy:stay-requested`, Buddy and lighting APIs. Preserve real Home and the directory throughout. Keep backup, `REASON.TXT`, endings and persistence on their existing stage schedule.

**Local preview:** Run `py -3 preview.py` and open [the production typo route](http://127.0.0.1:4040/pricng).

---

## Stage 1M and 1M.1 historical handoff

**Desktop correction:** Stage 1M.1 — Full-Bleed Desktop Cinematic Viewport

- **Root cause:** a contain-fit 16:9 room inside a scene shortened by the readout gave 235 px bars per side at 1917×918.
- **Fix:** a cover-style desktop camera (`--s` on `.scene` in `buddy.css`), shared by both stages, with a protected band (x 262–983, y 98–532). Unusually wide or short windows get a centred room plus a blurred extension of the same image. The readout blends in through a gradient, and mobile is unchanged.
- **Results:** 0 px side bars at all ordinary desktop sizes, including 1917×918.
- **Tests:** `tests/stage1m1.spec.js`; full suite **130/130** (2 workers).
- **Details:** ADR-024, QA §17, `references/analysis/stage1m1/`.

**Stage 1M baseline:** Stage 1L `746227c20bef518a8ca0171ed4afb3c79538a4c3` (reviewed and recommended for approval, and owner authorized Stage 1M).

**Approval record (from the project conversation):**
- Stages 1C–1F: approved by the project owner.
- Stages 1G–1L: reviewed and recommended for approval, with the next stage authorized each time.
- Stage 1M and 1M.1: reviewed and recommended for approval in the Stage 1N authorization.

---

## 1. Stage 1M Result

- **Mobile camera** (`@media (max-width: 760px), (orientation: portrait), (max-height: 500px)` in `buddy.css`, mirrored in `main.js`):
  - **Crop:** `--cam-x: 316; --cam-y: 84; --cam-w: 416; --cam-h: 416` (master px), applied to both stages by one CSS formula. Every layer keeps its master geometry, with no separate artwork and no transform.
  - **In shot:** the whole monitor, the sticky note, and the top of the keyboard and desk; peripheral props are cropped.
- **Readable:**
  - CRT `h1` ≥ 20 CSS px (27 at 390); prompt ≥ 14 px.
  - Readout dialogue 16 px, path 14 px; all mobile targets ≥ 44×44.
  - During conversation the full line shows in the readout (replacing the greeting), and the CRT keeps the headline.
- **Mobile room controls** (`.recovery__room-controls > .room-control[data-room-control]`):
  - Desk lamp: same `buddy:lamp-requested`, same controller, shared `aria-pressed`.
  - Monitor: same `setMonitor`, shared `aria-pressed`.
  - Visible state text is ON / OFF / STANDBY.
  - The physical hotspots drop out of the mobile layout and tab order.
  - Terminal, telephone and floppy controls are present, hidden and inert: activate them by removing `hidden`.
- **Shared wiring:** `initRoomHotspots(main.page)`; lighting and floppy use `eventRoot: main.page`; `initRoomLighting` accepts several lamp buttons.
- **Desktop:** unchanged composition; the readout is 13 px up to 1366 px wide and 14 px above, with a bordered suggestion link.
- **Dialogue fix:** intro beat 2 changed "the 28.8k modem" to "the old telephone line". Before and after are in `ADR-023`; `STORY.md` is unchanged because the line isn't in it.
- **Evidence** (`references/analysis/stage1m/`):
  - `mobile-before-after-360.png`
  - `mobile-viewports.png`
  - `mobile-states-390.png`
  - `desktop-regression-1024.png`
  - `mobile-390x844-full.png`
  - `desktop-1280x720.png`
  - `mobile-audit.json`
  - `stage1m-verify.mjs`
- Details: QA §16; manifest `stage1mMobileCamera`.

## 2. Must Be Preserved

- Locked artwork and floppy assets; ADR-013 to ADR-023.
- Stage 0 contracts; the five `buddy:*` events; the shared 1024×576 coordinate system and the camera variables.

## 3. Automated Tests

- `npm test -- --workers=2`: **117 passed, 0 failed, 0 skipped**.
- Repeats: wake/expression ×10 = 80/80; resize/orientation/shared state ×10 = 20/20.

## 4. Known Limitations

- Testing was emulation only (Edge via Playwright); no real phones.
- There is no `viewport-fit=cover`.
- The close-up intentionally crops the clock, plant, lamp and telephone.
- The harness file name still says "keyboard".
