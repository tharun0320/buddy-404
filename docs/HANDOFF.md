# HANDOFF.md — Stage 1K -> Stage 1L

**Last Completed Stage:** Stage 1K — Buddy's Live Animated Character & Programmable CRT Display *(Awaiting Human Visual Approval)*  
**Baseline:** Stage 1J `1389caa6655231fc70799d2fbdfa53892fa30de3` (reviewed and recommended for approval; owner authorized Stage 1K)  
**Next Stage:** **Stage 1L — Pixel-Aligned Desktop Assembly**  
**Human Approval Required Before Starting Stage 1L:** **YES**

**Approval record (from the project conversation):**
- Stages 1C–1F: approved by the project owner.
- Stages 1G–1J: reviewed and recommended for approval, with the next stage authorized each time.
- Stage 1K: not yet approved.

---

## 1. Stage 1K Result

- **Face** ([`buddy-face.js`](../site/assets/js/buddy-face.js)): `createBuddyFace({ id, expression })` builds an `aria-hidden` SVG from integer pixel rects traced off the master (viewBox `440,168 148×100` in master px).
  - Expressions: `asleep`, `waking`, `neutral`, `curious`, `happy` (canonical), `worried`, `corrupted`, `relieved`; all share one head.
  - 99.4% of the original's lit pixels are within 1 px of the recreation.
- **Display** ([`buddy-display.css`](../site/assets/css/buddy-display.css)): `.buddy-display` → `.buddy-display__canvas` re-creates the 1024×576 frame inside `.crt-screen-viewport`, holding the face slot, `h1.buddy-display__headline` and `p.buddy-display__prompt` with the cursor. Text is VT323 (OFL), and glow, blink, speaking mouth and reduced motion are handled in CSS.
- **Controller** ([`buddy.js`](../site/assets/js/buddy.js)): `initBuddy(faceEl, { dialogueEl, liveEl, initialExpression })` returns `{ setExpression, getExpression, wake({to}), sleep, blink, glitch(ms), speak(text,{expression,typewriter}), stopSpeaking({complete}), speaking, reset, destroy, pendingTimers }`.
  - **Wake race fixed:** a generation token plus one timer set. A deterministic paused-clock test fails on the old code and passes now; 10× repeats came back 150/150.
  - `createBuddyController` remains as a thin adapter for the current `main.js` and `window.BUDDY_STAGE1`.
- **Dialogue** ([`buddy-dialogue.js`](../site/assets/js/buddy-dialogue.js)): `createDialogueRenderer({ textEl, liveEl })` returns `{ show, complete, cancel, typing }`. It uses `textContent` only, makes one polite announcement per completed line, and a new line replaces the old.
- **Harness:** `tests/fixtures/stage1f-keyboard-harness.html?buddy=1&controls=1` (`&wake=1` runs the wake).
  - Controls: all expressions, wake, sleep, blink, glitch, next line (approved wording only), interrupt, complete line, reset, race scenario, plus the lighting, floppy and CRT-power controls.
- **Tests:** `tests/stage1k.spec.js` (9).
- **Evidence** (`references/analysis/stage1k/`):
  - Plates: `buddy-face-comparison.png`, `buddy-expressions-sheet.png`, `buddy-scenes-plate.png`, `buddy-viewports.png`.
  - Native screenshots: `buddy-opening-1024.png`, `buddy-dialogue-1024.png`.
  - Data and script: `buddy-audit.json`, `stage1k-verify.mjs`.
- Details: QA §14; `ADR-021`.

## 2. Must Be Preserved

- Locked artwork (QA §7.1), floppy assets (QA §12.1), and ADR-013 to ADR-021.
- Stage 0 contracts: HTTP 404, `[data-requested-path]`, `[data-fallback-note]`, `[data-suggestions]`, `a[data-home-link]`, conservative routes, safe path display, JS-disabled Home, root-relative assets.
- Events: `buddy:stay-requested` (window, `{ step, requestedPath }`), `buddy:terminal-requested`, `buddy:connection-requested`, `buddy:floppy-requested`, `buddy:lamp-requested`.

## 3. Automated Tests

- `npm test -- --workers=2`: **86 passed, 0 failed, 0 skipped**. Use 2 workers for full runs.

## 4. Known Limitations

- Production `404.html` still shows its pre-1A face (driven by the adapter). The traced face appears only in the harness until Stage 1L.
- The rendered strokes are crisper and slightly fuller than the bloomed original (IoU 0.673).
- The prompt font is VT323, which is close to but not identical with the master's thin terminal font.
- The headline uses a straight apostrophe to keep the existing `h1` contract.
- Long dialogue wraps within the prompt width; anything longer than about 3 lines needs the Stage 1L recovery presentation.
- The harness file name still says "keyboard".

## 5. Stage 1L Handoff

- Assemble the photographic desktop in `site/404.html`:
  - `.crt-stage` with `room-base.webp`;
  - the Stage 1C clip, LED and power button;
  - `.room-objects-layer` (floppy) and the lighting layers;
  - `.buddy-display` with `createBuddyFace` + `initBuddy` (replacing the adapter and old face);
  - the hotspots layer.
- Keep Home and route suggestions immediately usable. Use a compact in-world recovery presentation (do not cram links into the 252 px prompt), and keep the no-JS Home fallback.
- Add the room description from `environmentDescription` in the manifest.
- Map the `Stay and talk to Buddy` flow onto `speak()` while keeping `buddy:stay-requested` exactly as it is.
- **Await explicit human visual approval of Stage 1K before starting Stage 1L.**
