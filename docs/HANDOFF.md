# HANDOFF.md — Stage 1J -> Stage 1K

**Last Completed Stage:** Stage 1J — Final Static Environment Preservation & Quality Audit *(Awaiting Human Visual Approval)*  
**Baseline:** Stage 1I `7c004ec33567e352eb384b6067b7dc5c968c5619` (reviewed and recommended for approval; presets accepted; owner authorized Stage 1J)  
**Next Stage:** **Stage 1K — Buddy's Live CRT Face & Programmable Display**  
**Human Approval Required Before Starting Stage 1K:** **YES**

**Approval record (from the project conversation):**
- Stages 1C–1F: approved by the project owner.
- Stages 1G, 1H and 1I: reviewed and recommended for approval, with the next stage authorized each time.
- Stage 1J: not yet approved.

---

## 1. Stage 1J Result

- **Static environment production is closed.** Wall, banner, photo, schematic, plant, shelving, CRT vents, sticky note, calendar, storage cases, manual, pen holder, desk, foreground, CRT logo and both chassis are verified preserved original pixels in the lossless `room-base.webp` (`VP8L`, not re-exported). Manifest status: `verified-preserved-stage-1j`; the sticky note keeps its Stage 1C occlusion status.
- **Audit:** every region has `0` changed px for master vs clean (outside the authorized CRT mask), clean vs WebP, and WebP vs a fresh warm render. Full frame clean vs render is `0 / 589,824`. In dim, every region is graded consistently by the existing lighting.
- **Room description for Stage 1L** (manifest `environmentDescription`): "An old computer rests on a wooden desk beneath a warm lamp. A November 1995 calendar hangs on the wall, and a flip clock is frozen at 4:04 PM. A telephone, keyboard and a floppy disk labelled Buddy v0.1 surround the monitor." It is one description; decorative objects get no tab stops.
- **Evidence:** `references/analysis/stage1j/environment-comparison-plate.png`, `environment-pixel-audit.json` and `stage1j-verify.mjs`. Details: `docs/QA-REPORT.md` section 13; `ADR-020`.

## 2. Must Be Preserved

- Locked artwork (QA §7.1), the Stage 1H floppy assets (QA §12.1), and ADR-013 to ADR-020.
- `site/404.html`, host pages, `routes.js`, `preview.py`, `netlify.toml` and the Stage 0 navigation contracts (including JS-disabled Home).

## 3. Automated Tests

- `npm test -- --workers=2`: **77 passed, 0 failed, 0 skipped** (45.8 s, 0 server aborts).
- The `runOpeningWake()` timer race did not fire on this run but is **not fixed**.
- Recommended for future full runs: `--workers=2`. The 6-worker default stalled the single `preview.py` in Stage 1I.

## 4. Known Limitations

- Bounding boxes are coarse, and some overlap: the wall and desk boxes cover other objects, and the plant box includes the shelf and clock. The audit uses them as given.
- The sticky note stays baked in the room image; the Stage 1C clip handles occlusion.
- The harness file name still says "keyboard".
- Phones (Stage 1M) need visible controls for the terminal, connection, floppy and lamp.

## 5. Stage 1K Handoff

- Scope per `docs/ASSET-PRODUCTION.md`: Buddy's live CRT face and programmable display in the curved CRT viewport (Stage 1C). The live content sits at z 17 above the lighting grade (`lighting.css`).
- **Mandatory:** replace the superseded `site/assets/js/buddy.js` opening-wake logic and fix the `runOpeningWake()` race (`tests/stage1.spec.js:38`, failing at line 62 or 63) properly, without weakening the test.
- Keep the Stage 0 contracts (HTTP 404, route suggestions, JS-disabled Home) and the event contracts `buddy:terminal-requested`, `buddy:connection-requested`, `buddy:floppy-requested`, `buddy:lamp-requested` and `buddy:stay-requested`.
- **Await explicit human visual approval of Stage 1J before starting Stage 1K.**
