# Stage 5 Final Release Audit

**STAGE 5 PASSED — READY FOR PUBLIC DEPLOYMENT**

The Director’s Cut passed the local release audit after two small repairs. Public deployment, the public-source check and live HTTP verification belong to Stage 6 and require separate authorization.

- **Audit baseline** `8f83c28` on `master`. Baseline `npm test -- --workers=2` reproduced **212 passed**. The starting worktree contained only the pre-existing untracked `.claude/launch.json`.
- **Release scope** The original screenplay, physical artwork, camera, three games, four endings, storage contract and route rules carry forward. This audit changed JavaScript for Replay audio and terminal scrollback and added focused assertions.
- **Evidence** [Stage 5 browser, HTTP and performance evidence](../references/analysis/stage5/README.md) and [approved screenplay](FINAL-SCREENPLAY.md).

## Screenplay and pacing

An independent Playwright run began at the production `/pricng?fresh` URL with normal motion and real elapsed time. It played the complete three-game path to Ending B. Additional normal-motion visits exercised immediate Home recovery, the eligible departure, the shortest rescue, a trace paused in standby, and the recovered log after refresh. Reduced-motion and keyboard runs supplemented the wall-clock playthroughs.

| Screen | Observed behavior |
| --- | --- |
| 01 | 404 title, clear error, genuine Pricing suggestion, immediate Home and optional Stay. Warm room, happy Buddy and normal LED. |
| 02 | One click finished the current line. The following click advanced. Only the current dialogue remained visible. |
| 03–04 | Exact introduction and purpose beats. The acknowledgment exposed Checking connection while Home remained reachable. |
| 05 | Worried Buddy, dim room, amber LED and one incoming connection notice. |
| 06 | Sterile Evergreen recovery with simulated Pricing, separate real Pricing link and Home. Fictional action stayed on the missing URL. |
| 07 | Buddy’s warning matched the Pricing script. The unrelated-route branch was covered by the regression suite. |
| 08 | Evergreen maintenance copy, sterile lighting and red LED. No countdown or premature log. |
| 09–10 | Confession and decision each appeared once. Help Buddy advanced, while Return home navigated immediately. |
| 11–12 | The telephone was active and highlighted when requested. Its hotspot and accessible action opened the same diagram. Disconnect updated its status and restored Buddy’s reply within the same screen. |
| 13–14 | The grid and repair feedback preceded the floppy preparation. Both completing repair and skipping led to the same floppy state. The physical disk and visible action selected the same backup. |
| 15 | Selection, previews, commit and copy completion stayed in Screen 15. Empty and over-capacity writes were rejected. The complete path used exactly 1,440 KB. |
| 16 | The log showed the invented destination was blocked, Buddy accepted the risk and Buddy’s Y occurred exactly one second before arrival. A refresh after commitment recovered the original paused trace and arrival times. |
| 17A–D | All four resolved and returning presentations matched the approved outcome matrix. No obsolete intermediate screen surfaced. |

Opening remained stable for over 20 seconds before an early Home departure, with no ending written. The wall-clock trace advanced at about 20 seconds of active time. The standby branch’s wall-clock trace was about 22.8 seconds, and the recovered log preserved that visit’s original times. The focused tests separately exercised terminal and hidden-tab pauses and exact boundary behavior. The telephone announcement and outline made the physical control discoverable. The floppy dialogue and native action gave a clear route if the visitor missed the physical disk.

## Gameplay and outcomes

- **Telephone.** Physical hotspot, contextual control, connected and disconnected diagrams and Skip passed. The operation changes local story state and makes no network request.
- **Memory.** The exact six damaged positions were 2, 9, 13, 22, 28 and 33 among 36 native buttons. Keyboard and mobile emulated taps worked. A healthy block had no penalty, and a repeated repaired-block click or tap added no progress.
- **Backup.** All 64 combinations passed the capacity and ending tests. The six files total 2,080 KB. Exactly 1,440 KB is valid. Overflow and empty writes remain disabled. The backup preview returns focus to its invoking control. Resize and standby preserved selection. Repeat activation committed once, and copying stayed within the backup utility.
- **Outcome.** A followed an eligible genuine departure and appeared on revisit. B remembered the visitor, C greeted them as a stranger, and D remained silent and listed its actual saved files. The full path and shortest path both produced B with the same four files and the same 1,440 KB selection. Invalid or blocked storage, refresh, recovered log, `?fresh`, Replay and RESET BUDDY were exercised. Only Buddy’s storage key is cleared.

## Local HTTP, artwork and security

**104 real GET and HEAD requests passed.** The four real pages and 32 assets returned 200 with applicable MIME types and `nosniff`. All 16 missing paths returned 404 without a redirect. The missing GET bodies matched `site/404.html` byte for byte. Cases included every requested route, common misspellings, two malformed encodings, a Unicode route, a benign markup-shaped path and a 4,600-character path. Firefox, WebKit and Edge loaded root-relative assets from the same custom document. JavaScript disabled and individual failure of all 14 application modules retained genuine Home and directory recovery. See the exact paths and results in [HTTP and artwork evidence](../references/analysis/stage5/http-and-artwork.json).

All six SHA-256 values matched the locked manifest, including the source JPEG, master PNG, clean plate, WebP room, disk and desk patch. The real playthrough stayed on the original path through all fictional actions. It made no external requests, fetch or XHR. Path and terminal text use DOM text APIs, suggested destinations come from the fixed route allowlist, and the lone literal HTML assignment is a static SVG diagram. The terminal dispatches five known commands, with a confirmation step for deleting only Buddy’s record. The backup persists only fictional outcome data, and neither Evergreen nor the telephone collects payment, credentials or personal details, requests device permissions, or changes the network. The publish tree contains no credentials, trackers, archives, test harnesses, screenshots, local configuration or dependencies. Its six empty directory markers are harmless.

## Accessibility, browsers and evidence

| Engine | Coverage |
| --- | --- |
| Microsoft Edge 158 | 960×560, 1024×576, 1280×720, 1366×768, 1917×918, 1920×1080, 2560×1080, 320×568, 360×740, 390×844, 430×932, 768×1024 and 844×390. |
| Firefox 159 | 1366×768, 360×740 and 844×390 representative journeys. |
| WebKit 27.2 for Windows | 1366×768, 360×740 and 844×390 representative journeys. Web Audio is unavailable in this build and the app presents its disabled Sound Card fallback. |
| Chromium | Actual 200% browser zoom set through the browser tab API. The layout viewport changed from 1,262 to 631 CSS px, DPR changed from 1 to 2 and pinch scale remained 1. Home and dialogue remained operable. |

The layout runs exercised the opening, dialogue, takeover, both optional games, floppy, empty and selected backup, preview, log and ending. There was no horizontal overflow or curved-glass hit-target clipping in the measured states. The 320 CSS px layout reflowed normally and mobile measurements confirmed the 44 px target baseline in the recovery controls and memory grid. Keyboard coverage included the full path to Ending B, skip and physical shortcuts, the repaired terminal history, focus restoration and recovery without history. The dialogue, repair progress and disk feedback use text and live announcements. The no-motion path renders complete lines immediately. The CRT cursor animates at about 0.9 Hz in normal motion. Brightness changes are guarded, and no rapid flashing was observed.
Axe-core 4.14.1 found one serious issue on the baseline when the terminal log overflowed. After repair, **20 rendered scans found zero violations** across the requested surfaces and all three locales. Axe requested manual review where it could not infer contrast from the photographic CRT or the symbolic memory labels. Each memory button has a descriptive name with its position and state. Representative rendered samples were readable, with median glyph-to-background ratios from 6.14:1 for the Evergreen simulation note to 13.45:1 for utility status or warning text. These are raster samples and automated checks. Full assistive-technology and physical-device conformance remains unverified. Windows rendered supported Tamil and Hindi glyphs with Nirmala UI fallback. Native-speaker wording approval and real-speaker listening remain human checks.

## Performance

| Median, three navigations per profile | FCP | LCP | CLS | Observed blocking | Script execution | Requests | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1366×768 desktop loopback | 76 ms | 76 ms | 0.081 | 0 ms | 34 ms | 29 | 863.9 KiB |
| 390×844 throttled mobile | 1,216 ms | 4,680 ms | 0.012 | 65 ms | 76 ms | 27 | 830.1 KiB |

Cold-cache navigations used a genuine HTTP 404, three runs per profile, Edge on Windows and a seven-second sample. The desktop profile used loopback with no throttle. Mobile used 390×844, DPR 2, 4× CPU slowdown, 150 ms latency, 1.6 Mb/s down and 0.75 Mb/s up. Blocking time is the sum of each observed long task’s portion over 50 ms after FCP in the sample. It is a bounded DevTools measurement. The browser logged each intentional document 404. There were no failed subresources, unexpected console errors, duplicate network URLs or JavaScript exceptions. The 619,602-byte locked room was LCP on both profiles. Audio creates no context before opt-in. The inspection found no persistent JavaScript polling loop. The active visual filters and short animations belong to the locked composition. See [performance samples](../references/analysis/stage5/performance.json).

## Defect disposition

| Ref | Severity | Observed and disposition |
| --- | --- | --- |
| S5-01 | P1 · fixed | A scrollable terminal history lacked an explicit focus stop and accessible name. It now has both, with keyboard scrolling and Escape focus restoration exercised. |
| S5-02 | P1 · fixed | Replay restarted the hum after the visitor reached silent Ending D with sound opted in. Replay now mutes before restoring the opening. The same AudioContext can be opted into again. |
| S5-03 | P2 · retained | Slow-profile LCP reflects the locked artwork transfer. FCP and genuine recovery were earlier. No asset re-encoding or camera change was made. |
| S5-04 | P2 · test observation | One concurrent-suite run found the old floppy fixture measuring a return before animation geometry settled. The same unchanged test passed five isolated repeats. The isolated full-suite result is recorded below. |

No verified P0 defects or unresolved P1 defects remained. The two reproduced regressions failed before the fixes and passed afterward.

## Official rules and estimated judging score

As checked on 30 November 2026, the event closes at **17:17 IST**. The official sources confirm the four eligibility gates and five rubric weights (live shallow and nested custom 404 responses, sprint originality, and honest AI disclosure govern eligibility). Submission also requires a public home and missing URL, public repository with run instructions, the short project story and credits. The walkthrough recording is optional. Git’s first code commit was at 20:22 IST on 29 November, after the 17:17 kickoff. The locally supplied master JPEG was written at 21:17 IST and committed at 21:27 IST. This is local evidence of sprint work. The owner can confirm any work performed outside the checkout. [Event rules](https://hax.baby/hack404) · [Official problem statement](https://hax.baby/hack404/problem)

The audit checked the bundled VT323 and IBM Plex Mono SIL OFL 1.1 notices, Playwright’s Apache 2.0 license and the provenance and disclosure for the original master artwork. The accessibility tool was used outside the project dependencies. [Credits and licenses](../CREDITS.md)

| Official criterion | Estimate | Audit basis |
| --- | ---: | --- |
| Weirdness and originality | 27/30 | A specific Old Computer world with an honest 404 as the story’s premise, plus meaningful revisits. |
| Helpfulness while lost | 18/20 | Direct Home, conservative genuine suggestions and actual local 404s. The live gate remains. |
| Craft and code quality | 17/20 | Stable local single-page state, licensed local assets, 104 HTTP checks and three engine families. |
| Delight and interaction | 13/15 | Three purposeful tactile interactions and a grounded log reveal. |
| Accessibility and performance | 11/15 | Keyboard routes, reflow and clean automated rescans, with a slow-network LCP and human verification still open. |
| **Estimated total** | **86/100** | Local estimate, subject to judges and the required live gates. |

## Stage 6 deployment handoff (Vercel)

After separate authorization, publish the audited commit to the team’s public repository and import it in **Vercel**. Keep the root directory at the repository root. The root `vercel.json` sets `"framework": null`, `"buildCommand": ""`, `"installCommand": ""`, `"outputDirectory": "site"`, and the security response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`). Static files retain precedence, and Vercel automatically serves `site/404.html` with a genuine HTTP `404` for unmatched shallow and deeply nested static paths without any SPA `200` catch-all rewrite. **Platform caveat:** Vercel reserves `/api/*` paths for Serverless/Edge Functions, so unmatched `/api/*` requests return Vercel’s standard API error rather than the static `404.html`; all regular website paths return the custom 404 experience with HTTP `404`. [Vercel custom 404 documentation](https://vercel.com/docs/routing/custom-404-pages)

Before submitting, substitute the real origin for `https://YOUR-SITE.vercel.app` and inspect GET and HEAD without following redirects.

```powershell
$origin = 'https://YOUR-SITE.vercel.app'
foreach ($route in @('/', '/about/', '/pricing/', '/contact/', '/assets/js/main.js', '/pricng', '/a/b/c', '/weather/moon', '/a-new-missing-link')) {
  curl.exe -sS -o NUL -w "GET %{http_code} %{redirect_url}`n" "$origin$route"
  curl.exe -sSI "$origin$route"
}
```

The real pages and asset must return 200, and all missing document requests must return 404 without a Location header. Open a new missing route in a fresh browser context, confirm the document status in DevTools, inspect nested asset requests and follow Home. Confirm public repository visibility, then enter the live home URL, a verified broken URL, the repository URL, the story and the disclosure in the official workspace before the deadline. The README describes the idea and build. The local repository has no configured remote.

## Test and Git record

- Baseline `npm test -- --workers=2` at `8f83c28` → **212 passed**.
- Two specific regressions were observed red on the baseline and both passed after the repairs.
- Focused re-run of Director’s Cut, Stage 2, Stage 3, backup logic and Stage 4 → **67 passed**.
- First post-repair full run alongside multiple browser audits → **212 passed, 1 failed** in the Stage 1H floppy harness. The assertion and production floppy code were preserved. Five isolated repeats passed.
- Isolated final `npm test -- --workers=2` → **213 passed**.

Only the Stage 5 fixes, focused regressions, audit evidence and documentation were staged. The verified changes are in the local commit containing this report on `master`, based on `8f83c28`. The pre-existing `.claude/launch.json` retains its original contents and remains untracked. Stage 6 remains gated.
