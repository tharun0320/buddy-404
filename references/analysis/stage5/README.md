# Stage 5 audit evidence

All captures and browser records came from the production document on the local preview. The original Director’s Cut storyboard remains in its own directory.

- [Normal-motion full playthrough](screenplay-live.json) records the opening through Ending B, including the three games, measured trace, observed dialogue and actions, genuine URL and outcome.
- [Independent wall-clock branches](live-branches.json) captures the early Home departure, all four outcomes, the same 1,440 KB Ending B file set through the short path and the log recovered after a standby-paused trace.
- [Browser layouts](browser-layouts.json) records 13 Edge layouts and three each for Firefox and WebKit. The check compares control hit points against the curved glass and measures horizontal reflow and touch targets.
- [Accessibility](accessibility.json) summarizes the baseline finding, all 20 final axe scans, pixel contrast samples, browser zoom and resolved recovery fonts. The contrast probes compare a visible text capture with its transparent-text background and report the strongest luminance-difference decile. Antialiased edge pixels can remain in that sample.
- [HTTP and artwork](http-and-artwork.json) records 104 direct HTTP requests, six SHA-256 comparisons and the deployable tree. [Recovery fallbacks](module-failures.json) lists the 14 individual module failures and the JavaScript-disabled check.
- [Performance](performance.json) retains three cold navigations per profile, server status, request count, available timings and resources. The only browser console error in each navigation was the intentional HTTP 404.
- [Terminal history in keyboard focus](terminal-keyboard-focus.png), [memory repair at 360 CSS px](memory-360.png), and [conversation controls at actual 200% browser zoom](browser-zoom-200.png) document representative audit surfaces.

[Main audit, test record and deployment instructions](../../../docs/STAGE5-FINAL-AUDIT.md).
