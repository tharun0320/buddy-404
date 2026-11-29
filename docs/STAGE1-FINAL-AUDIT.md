# Stage 1N independent acceptance audit

> The [Stage 1O follow-up](#stage-1o-follow-up) records the current unified CRT interface.

**STAGE 1N CONDITIONALLY PASSED — REMAINING BLOCKERS DOCUMENTED**

The local production page meets the technical gate after the repairs below. The remaining freeze gate is the project owner's explicit visual sign-off on Stage 1N. The owner authorized this audit and accepted the established photograph, character, lighting and responsive composition. That authorization covered Stage 1N. See [visual acceptance](VISUAL-ACCEPTANCE.md#5-pass--fail-acceptance-gate-stage-1n) and [handoff](HANDOFF.md).

## Baseline and visual authority

- Audited on 30 November 2026 from `6fde34beb477bb6a068da10f45a56945cca9b610` (Stage 1M.1). The only initial workspace item outside Git was `.claude/launch.json`.
- The code-first room (`c79ddde`) established interaction and navigation but missed the intended photographic composition. Stage 1A (`f3530f0`) made the master the visual authority, Stage 1B prepared the lossless CRT plate, and Stage 1L (`746227c`) replaced the old room in production. Stages 1M and 1M.1 then shared one scene transform per viewport between the art and control layers.
- All six SHA-256 values below matched `references/asset-manifest.json`. [Measured hashes and asset sizes](../references/analysis/stage1n/artwork-checksums.json).

| Artwork | Observed SHA-256 |
| --- | --- |
| `master-reference.png` | `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E` |
| `master-reference-source.jpg` | `C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5` |
| `room-base-clean.png` | `D455D9220BD5C52E80E6A2A06B1C23191CEA14BE65C804973B8B2E876D34110C` |
| `room-base.webp` | `47AC6E00EF13860490AD5AD796A72A2113696D470CD9E395C78637F53E2ED9C4` |
| `floppy-disk.webp` | `1210A9A083224FAAB3DF967A83E3FB89219FFDC4B70D4B62E74AA2024B583DEC` |
| `desk-patch-floppy.webp` | `A69E83A5B87398ED9C6CE028809C9537C80BA3B37B47B7C28F74C2AE7B25D922` |

## Visual fidelity and reflow

- Inspected the production room at 1024×576, 1280×720, 1366×768, 1366×650, 1440×900, 1536×864, 1917×918, 1920×1080, 2560×1080 and 2560×1440. The scene stayed proportionate, navigation fit, and both active hardware centers accepted pointer input. At 1366×650 and 2560×1080 the documented photographic extensions filled the side space. [Headed laptop capture](../references/analysis/stage1n/laptop-1917x918.png), [Full HD](../references/analysis/stage1n/1920x1080.png), [1366×768](../references/analysis/stage1n/1366x768.png).
- Mobile emulation covered 320×568, 360×740, 375×667, 390×844, 430×932, 768×1024 and 844×390. The camera kept the bezel, live CRT, sticky note and keyboard aligned in each view. The readout and touch controls reflowed without horizontal overflow. The 844×390 landscape view has a centered square scene and uses vertical scrolling to reach the readout. [320px opening](../references/analysis/stage1n/320x568.png), [360px](../references/analysis/stage1n/360x740.png), [390px](../references/analysis/stage1n/390x844.png), [viewport measurements](../references/analysis/stage1n/viewports.json).
- At 1:1 master scale the comparison measured **0 changed RGB pixels outside the CRT viewport** and **0 on the sticky-note polygon**. The sticky-note bounding box included 162 changed pixels from the adjacent live glass. The 50% overlay shows the aligned aperture and paper edge. For pixel sampling the audit pinned the production scene to 1024×576 and suppressed the 28px transition into the recovery readout. [Comparison and overlay](../references/analysis/stage1n/master-vs-production.png), [pixel counts](../references/analysis/stage1n/pixel-comparison.json).
- The actual local Edge content area measured 1917×918 at DPR 1 on a 1920×1080 laptop display. A headed 200% Edge page-zoom session and separate 320 CSS px reflow check preserved access to the dialogue and genuine Pricing link. [Headed browser measurements](../references/analysis/stage1n/headed-browser.json), [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## HTTP and recovery

| Local direct requests | GET | HEAD |
| --- | --- | --- |
| `/`, `/about/`, `/pricing/`, `/contact/` | 200 | 200 |
| `/pricng`, `/abut`, `/contat`, `/nope`, `/a/b/c`, `/some/unknown/deep/path` | 404 | 404 |
| `/%E0%A4%A`, `/%ZZ`, an 8,192-character segment, and encoded markup with no executable content | 404 | 404 |

Requests went to `py -3 preview.py` on `127.0.0.1:4040` with redirect following disabled. All missing GET bodies matched the production document's SHA-256, every HEAD response had an empty body, and no tested route returned a `Location` header. The three named typos suggested Pricing, About and Contact respectively. Arbitrary paths showed the real directory without a match. Query and hash text stayed out of the readout, and markup-shaped text stayed a text node. The nested page loaded local CSS, modules, fonts, images and icons with HTTP 200 and expected MIME types. Test harness URLs returned the custom 404. [Raw HTTP and browser request evidence](../references/analysis/stage1n/http.json).

`netlify.toml` publishes `site` and uses an unforced wildcard with status 404. Netlify's documented file shadowing and custom error behavior support this configuration. Public deployment and public GET/HEAD remain Stage 6 verification. [Netlify redirect options](https://docs.netlify.com/manage/routing/redirects/redirect-options/#custom-404-page-handling).

## Interactions and accessibility

- Monitor on/standby/restoration synchronized the CRT, LED and both controls. The lamp hotspot changed the scene to dim through the lighting controller. Mobile and desktop controls shared state across resize. The introductory conversation advanced through happy, curious and relieved. Terminal, telephone and floppy were hidden in both layouts, absent from the focus order and ignored by the delegated click handler. The room overlays permitted pointer input. [Standby](../references/analysis/stage1n/standby.png), [lamp dim](../references/analysis/stage1n/lamp-dim.png), [interaction log](../references/analysis/stage1n/interaction.json).
- The eight expressions, deterministic wake and blink, dialogue replacement, newer expression precedence, duplicate initialization, reset and destroy passed their tests. A synthetic visibility-change check removed the blink timer while hidden and restored one on return. The actual tab-switch probe in Playwright-controlled Edge kept reporting the document visible, so the browser's native background lifecycle remains unverified.
- Keyboard order started with the skip link and Home. Enter on the skip link moved subsequent Tab navigation to Home. Focus stayed visible and reachable as the viewport scrolled. Each mobile layout exposed a single lamp and monitor control, and every measured active mobile readout target was at least 44×44 CSS px. Chromium's accessibility tree exposed the main landmark, directory, room description, heading, links and native buttons. Contrast on the tested readout pairs ranged from 7.79:1 to 13.52:1. On the desktop photo, focus visibility was inspected visually. [Keyboard focus](../references/analysis/stage1n/keyboard-focus.png).
- A mutation observer recorded one completed caption update and zero intermediate updates while Buddy typed. The mobile live region now exists when its first line arrives. Edge's accessibility tree and DOM updates were inspected. Screen-reader speech and full WCAG conformance remain unverified.
- With JavaScript disabled on a deep missing URL, the static face, headline, Home and all four directory destinations worked. Aborting the entry module, route module, face module or lighting module still left the static recovery links usable. [JavaScript disabled](../references/analysis/stage1n/javascript-disabled.png).
- Stage 1 plays no audio. The cursor runs at about 0.9 Hz, the desk-lamp click handler accepts at most two toggles per second, and the lamp transitions run over 650 ms in the normal motion mode. Reduced motion removes those CSS transitions and the cursor animation. The future Evergreen scene should use smooth or steady state changes and verify any bright or red effect against the flash limit. [WCAG 2.2 flash criterion](https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold).

## Performance and code quality

One unthrottled local Edge sample recorded a 5.2 ms document response start, 82.5 ms DOMContentLoaded, 86.7 ms load and 96 ms LCP. The 23 resource entries totalled 782,189 transfer bytes, including 775,289 bytes of decoded resource bodies. The 619,602-byte room plate was the LCP element and had one resource timing entry despite its use for the side extensions. The entry page made no third-party requests and emitted no application errors. The missing document itself accounts for Edge's expected 404 console diagnostic. Test-only harnesses are outside the publish root. [Resource Timing and LCP](../references/analysis/stage1n/performance.json).

The desktop extension paints a large filtered bitmap, and the hidden floppy overlays request 34,012 bytes before backup is playable. Blink and the decorative cursor are the main recurring idle work. Camera resize is CSS driven, and room hotspot clicks use one delegated listener. Lighthouse, axe-core, real phones, Safari and Firefox were unavailable for this run. Timings represent a local sample without network throttling.

## Tests and findings

- Independent baseline suite **130 passed**. Final `npm test -- --workers=2` **135 passed, 0 failed, 0 skipped**. All five new cases failed against the baseline for the expected reasons before the repairs.
- Nine Stage 1K tests, three selected resize/shared-state tests, and the new motion-preference test ran 10 times each. **130 passed, 0 failed, 0 skipped**. [Actual Playwright output](../references/analysis/stage1n/test-results.txt).
- The Stage 1K paused-clock tests are unchanged since `497c09f`. One holds wake at asleep, sets neutral and advances through 820 ms. Another sets asleep and crosses the 280 ms callback, then advances through completion. A test-only interception removed timer cancellation and token invalidation and reproduced both old overwrites. Older production test edits updated selectors and camera geometry to match the photographic layout. Dedicated checks retained coverage for 404 routing, Home, the protected band and no-JS recovery. [Controlled wake regression evidence](../references/analysis/stage1n/wake-guard-mutation.json).

| Severity | Finding | Disposition |
| --- | --- | --- |
| P0 | None in local 404 routing or escape navigation. | Public HTTP gate remains scheduled for deployment. |
| P1 | The visual error message disappeared in monitor standby. | Added a recovery-panel 404 message in standby. |
| P1 | The first mobile live region was removed from the accessibility tree while empty. | Kept it mounted and added atomic completed-line updates. |
| P1 | Enabling reduced motion mid-wake chose neutral. It could also change a deliberate asleep state. | Settle only a pending wake to its requested expression. |
| P2 | Below-fold Pricing link at 320px and clipped link at 360px. | Put recovery ahead of the mobile greeting and shortened the matched-route lead on mobile. Both links now fit the opening viewport. |
| P2 | Short landscape requires scrolling to reach route recovery. | Deferred. The current scene framing is accepted and keyboard scrolling reaches every control. |
| P3 | The decorative cursor can loop indefinitely and the wide backdrop and hidden disk assets add work. | Deferred. Reassess the cursor and profile actual devices when performance and motion QA are in scope. |

## Stage 2 readiness

The photographic layers, route allowlist, character, lighting and physical controls can support Stage 2 without restructuring the scene. Keep story decisions in one state machine. Have the entry point hand it the voluntary `buddy:stay-requested` transition and retire the local intro step counter when story takes over. Present the fabricated destination inside the existing document. Keep real recovery links intact, register the first eligible departure only during takeover, and send story expression and mood changes through Buddy's controller and `BUDDY_ROOM.lighting.setMood()`.

The four hardware requests bubble from native controls with hotspot and input detail. The stay request is emitted on `window` with step and displayed path. A future story layer can listen to these boundaries while keeping its own state. When backup activates, sync the lifted hotspot with the floppy state across the visual and controls stages. The existing lift selector expects those elements under the same `data-floppy-state` ancestor. When replay is built, reset the live readout and CRT mode along with character, room and newly versioned fictional progress. Keep deterministic capacity and ending rules in that state layer. Keep the recovered `REASON.TXT` independent of floppy capacity.

Stage 2 may start after explicit Stage 1 freeze approval and Stage 2 authorization. The Stage 1N commit preserves the locked artwork and includes the requested evidence. No public deployment was performed.

## Stage 1O follow-up

The owner accepted the established photograph, character, desktop framing and mobile camera in the Stage 1O brief. The Stage 1N audit above remains the independent record for `0d6a698`. Stage 1O supersedes its separate desktop readout with one native terminal that moves between the glass and a fallback mount. All three existing conversation beats are carried forward verbatim. The 404 error and a separate completed-line live region retain their accessibility roles.

Stage 1O is ready for owner visual review. A public Netlify check, actual phones and screen-reader speech remain outstanding verification. [Stage 1O visual gate](VISUAL-ACCEPTANCE.md#6-stage-1o-unified-crt), [Stage 1O QA results](QA-REPORT.md#19-stage-1o-unified-crt).
