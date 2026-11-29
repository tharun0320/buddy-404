# HANDOFF.md — Stage 1A -> Stage 1B

**Last Completed Stage:** Stage 1A — Master Visual Reference Lock & Asset Production Blueprint *(Awaiting Human Approval)*  
**Next Stage:** **Stage 1B — Prepare Desktop Master Artwork Plate & Empty CRT Screen**  
**Human Approval Required Before Starting Stage 1B:** **YES**

---

## 1. Locked Visual Authority & Blueprint Artifacts

- **Master Reference (Untouched):**
  - [`references/master-reference.png`](../references/master-reference.png) (`1024 × 576`, `16:9`, PNG, `SHA-256: CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E`)
  - [`references/master-reference-source.jpg`](../references/master-reference-source.jpg) (`1024 × 576`, original JPEG, `SHA-256: C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5`)
- **Production Guides & Manifest:**
  - [`references/analysis/master-annotated.png`](../references/analysis/master-annotated.png) — 35 numbered object boundaries, CRT glass aperture, sticky-note overlap, interactive anchors, and lamp light cone.
  - [`references/asset-manifest.json`](../references/asset-manifest.json) — Machine-readable coordinates, normalized bounds, anchors, `zIndex`, sampled colors, and A–F production methods for all 35 assets.
  - [`docs/VISUAL-LOCK.md`](VISUAL-LOCK.md) — Non-negotiable visual fidelity rules & safe replacement plan for prior code-first commit `c79ddde`.
  - [`docs/ASSET-INVENTORY.md`](ASSET-INVENTORY.md) — Film-set analysis, sampled palette, 35-object inventory, and **Telephone vs Dial-Up Modem discrepancy report**.
  - [`docs/ASSET-PRODUCTION.md`](ASSET-PRODUCTION.md) — Gated production plan covering Stages 1A through 1N.
  - [`docs/VISUAL-ACCEPTANCE.md`](VISUAL-ACCEPTANCE.md) — Side-by-side, 50% overlay, pixel-diff, and human visual sign-off protocol.
- **Prepared Empty Production Folders:** `site/assets/artwork/`, `site/assets/objects/`, `site/assets/character/`, `site/assets/effects/`.

---

## 2. Open Human Decisions Needed Before Later Sub-Stages

1. **Stage 1B Approval:** Approve starting Stage 1B (`site/assets/artwork/room-base.webp` with cleaned dark curved CRT screen interior inside `x: 376..674, y: 136..357` while keeping all non-CRT pixels locked 1:1).
2. **Telephone vs Dial-Up Modem Choice (needed before Stage 1G):** `references/master-reference.png` shows a beige desktop push-button telephone (`obj-20`/`obj-21`) with a coiled handset cord (`obj-22`), **not** a separate external dial-up modem box. Please confirm Option 1 (use the existing telephone handset/cord for the Stage 4 disconnect interaction) or Option 2 (pop-over line-jack inspection on telephone click).
3. **Master Image AI Generator Name (needed before Stage 6 submission):** Please confirm which AI image tool generated `master-reference-source.jpg` so `CREDITS.md` records complete disclosure.

---

## 3. Existing Code & Test Status

- **Stage 0 Baseline (`3387bcd`):** **31 / 31 passing** (`tests/http.spec.js` 20/20, `tests/routes.spec.js` 11/11). All host pages, `netlify.toml`, `preview.py`, and `routes.js` remain completely untouched and verified.
- **Superseded Code-First Stage 1 (`c79ddde`):** Preserved safely in Git history (no destructive reset); will be replaced cleanly in place during Stages 1B–1N per `docs/VISUAL-LOCK.md`. Note: `tests/stage1.spec.js:63` exhibited 1 wake-timer race flake (`36/37` passed in baseline run) in the old `buddy.js` controller.
