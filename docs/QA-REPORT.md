# QA-REPORT.md — Stage 1 Verification Evidence

**Stage:** Stage 1 — Original Art Direction, Cinematic 1995 Environment & Buddy's Opening Screen  
**Verification Date:** 29 November 2026  
**Environment:** Windows, Node `v24.22.0`, npm `11.19.1`, Python `3.15.0` (`py -3`), Microsoft Edge (`channel: 'msedge'`), `@playwright/test` `1.65.1`.

---

## 1. Baseline & Final Automated Test Results (`npm test`)

- **Baseline Check (Commit `3387bcd` before Stage 1 edits):** **31 / 31 passed** (`5.7s`).
- **Final Stage 1 Verification (`npm test` after final visual refinement):** **37 / 37 passed** (`21.3s`, 0 skipped, 0 modified Stage 0 assertions):
  - `tests/http.spec.js` (20 tests): `GET`/`HEAD` HTTP `200` on `/`, `/about/`, `/pricing/`, `/contact/`; genuine HTTP `404` without redirect on `/nope`, `/a/b/c`, `/pricng`, `/some/unknown/deep/path`, malformed encodings, and path-traversal attempts; HTTP `200` and verified MIME types on core assets.
  - `tests/routes.spec.js` (11 tests): typo matching (`/pricng`, `/abut`, `/contat`), conservative unknown fallback, allowlist enforcement, safe `textContent` rendering, zero console/JS/asset errors, `360px` no-overflow host & 404 checks, keyboard `Tab` reachability to Home, and JS-disabled Home navigation.
  - `tests/stage1.spec.js` (6 new Stage 1 tests):
    1. All Stage 1 assets (`/assets/js/buddy.js`, `/assets/images/keyboard.svg`, `mouse.svg`, `floppies.svg`, `/assets/fonts/vt323-latin-400.woff2`, `ibm-plex-mono-latin-400.woff2`, `ibm-plex-mono-latin-600.woff2`) return `200 OK` and load with zero broken requests or `pageerror`s at nested `/a/b/c`.
    2. Opening dialogue lines, all 8 reusable facial expression states (`asleep`, `waking`, `neutral`, `curious`, `happy`, `worried`, `corrupted`, `relieved`), and zero `<audio>`/`<video>` autoplay elements verified.
    3. `"Stay and talk to Buddy"` updates dialogue/expression cleanly and dispatches `buddy:stay-requested` hook for Stage 2.
    4. Desk lamp toggle flips `data-lighting` (`warm` <-> `dim`) and `aria-pressed`.
    5. Zero horizontal overflow (`scrollWidth === innerWidth`) verified across `1920x1080`, `1440x900`, `1280x720`, `390x844`, and `360x740`.
    6. `prefers-reduced-motion: reduce` keeps Buddy awake immediately with zero wake delay or flashing.

---

## 2. Multi-Viewport Screenshot Inspection & Critique Fixes

Screenshots captured via headless Microsoft Edge (`qa-screenshots/stage1/`, gitignored local QA folder):
- `qa-screenshots/stage1/desktop-1920x1080-pricng.png` (`1920x1080`, exact 100vh fit)
- `qa-screenshots/stage1/desktop-1440x900-pricng.png` (`1440x900`, exact 100vh fit)
- `qa-screenshots/stage1/desktop-1440x900-nope.png` (`1440x900`, `curious` fallback state)
- `qa-screenshots/stage1/desktop-1440x900-talk-dim.png` (`1440x900`, `Stay and talk` + `dim` lamp lighting proof)
- `qa-screenshots/stage1/desktop-1280x720-pricng.png` (`1280x720`, exact 100vh fit after refinement)
- `qa-screenshots/stage1/mobile-390-pricng.png` (`390x844` full-page close-up framing)
- `qa-screenshots/stage1/mobile-360-abc.png` (`360x740` full-page close-up framing, nested `/a/b/c`)

### Defects Found in Pass 1 Visual Critique & Fixed in Pass 2
1. **Desktop floating lamp & clock:** Initially stacked vertically in side columns, causing the lamp and clock to hover above the wooden desk line. Fixed by grounding lamp + floppy disks side-by-side on the continuous wooden desk plane and seating the `04:04` clock directly atop the external modem casing.
2. **Disconnected modem phone cord:** Initially terminated mid-air separate from the wall jack. Fixed by integrating the wall telephone jack and continuous curved RJ-11 plug directly behind the modem.
3. **`1280x720` bottom clipping (`764px` -> `720px`):** Compacted `max-height: 780px` spacing so Buddy, hardware, and the Evergreen directory bar fit cleanly inside `720px`.
4. **Mobile pedestal/desk gap:** Raised mobile `--desk-plane-height` (`545px`) so Buddy's pedestal rests directly on the wooden tabletop without floating above the wood grain.

---

## 3. Untested / Deferred Outside Stage 1 Scope

- **Human Visual Approval:** Required before advancing to Stage 2.
- **Public Netlify Live Deployment & Hosted `curl -I` Check:** Intentionally deferred locally until core stages complete.
- **Full `axe-core` & `Lighthouse` Audits:** Scheduled for Stage 5.
- **Stage 2–4 Gameplay, Audio, Persistence & i18n:** Excluded by Stage 1 scope gate.
