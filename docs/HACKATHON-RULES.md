# HACKATHON-RULES.md — Verified Official Requirements

**Official event page and problem statement rechecked on 30 Nov 2026.** The governing deadline, eligibility gates, rubric and deliverables match the earlier record.

- Event Page: https://hax.baby/hack404
- Official Problem Statement: https://hax.baby/hack404/problem
- Machine-Readable Digest: https://hax.baby/llms.txt & https://hax.baby/llms-full.txt

---

## 1. Eligibility & Team Structure

- **Cost & Eligibility:** Free (`₹0.00`), online, worldwide, open to all skill levels.
- **Team Size:** **1 to 3 builders**. Each teammate registers with their own haX.baby account and joins one team via workspace join code. One submission per team.

---

## 2. Official Window (IST / UTC+05:30)

- **Registration:** Until `29 November 2026, 17:16 IST`
- **Kickoff & Problem Statement Unlock:** `29 November 2026, 17:17 IST` (24-hour build clock begins)
- **Submissions Open:** `30 November 2026, 05:17 IST` (teammates can update until freeze)
- **Hard Deadline / Submission Freeze:** `30 November 2026, 17:17 IST sharp` (late entries return `410 Gone`)
- **Judging & Results:** `December 2026`

---

## 3. Mandatory Pass/Fail Containment Gates

Failing **any single gate** disqualifies the entry from ranking:

1. **GATE 01 — Missing Routes Render Your 404:** Judges visit your live site and invent both shallow (`/nope`) and nested (`/a/b/c`) nonexistent URLs; both must render your custom 404 page.
2. **GATE 02 — True HTTP 404 Document Status:** Verified via browser DevTools (`Network -> Doc`) and `curl -I`. Returning `200 OK` (SPA catch-all trap) or redirecting (`301`/`302`) to `/404` fails. Real routes (`/`) and static assets (`/favicon.ico`, CSS, JS, images) must still return `200 OK` even when loaded from nested missing paths.
3. **GATE 03 — Original Sprint Work:** Planning, sketching, and tooling setup may precede `17:17 IST`; submitted code and design must be crafted after the kickoff brief release.
4. **GATE 04 — Honest AI & Asset Disclosure:** Credit all third-party/open-source libraries, fonts, audio, and art, and accurately disclose every AI tool used and what each assisted with (or state `None`).

---

## 4. Judging Rubric (100 Points)

| Criterion | Points | Official Focus |
| :--- | ---: | :--- |
| **Weirdness & originality** | 30 | Memorable concept (not a template joke), multi-visit surprise, commits to its own logic |
| **Helpfulness while lost** | 20 | Visible escape (`Home`/`Back`/search) working in a fresh tab with zero history, clear human explanation, true HTTP `404` |
| **Craft & code quality** | 20 | Clean repo + runnable `README`, zero console errors, zero broken assets, responsive on phone and laptop |
| **Delight & interaction** | 15 | Worth playing with/discovering, thoughtful motion/sound/copy timing, screenshot-worthy moment |
| **Accessibility & performance** | 15 | Keyboard & screen-reader friendly, `prefers-reduced-motion`, readable contrast, fast on slow connections |

- **Tie-breaker:** `Weirdness & originality` first, then `Helpfulness while lost`.

---

## 5. `Old Computer` Category (`FILE 04-C`) Brief

- **Official Tone Spark:** *"Insert Disk 404 — Amber phosphor, directory trees, and honest machine recovery."*
- **Do:** Pick a specific computing era and borrow its habits and colors; support real keyboard controls (`Enter`, arrows, shortcuts) alongside mouse and touch.
- **Avoid:** Do not trap visitors in cryptic shells requiring undocumented command guessing; do **not** copy organizer sample texts (`Side B`, `Lunar`, `Clover Lane`) verbatim.

---

## 6. Optional Cursed Side Quests

Official pages list six optional side quests:
1. The guestbook of the lost *(excluded in our frozen scope)*
2. It knows the way back *(kept — `routes.js`)*
3. Sound, with a mute *(kept for Stage 4)*
4. Works offline *(deferred unless core & HTTP 404 remain airtight)*
5. A secret for the curious *(kept for Stage 4 — hidden terminal)*
6. Lost in three languages *(kept for Stage 4 — English, Tamil, Hindi)*

**Rule check:** Official rules explicitly state these award **no separate bonus points**; they only help organically inside Weirdness, Helpfulness, and Delight.

---

## 7. Content, Safety & Accessibility Rules

- No malware, hidden trackers, crypto miners, pop-up traps, or hateful, gory, or explicit content.
- **Audio must stay silent until clicked**, with a visible mute control.
- Verify at **`360px` mobile width**, keyboard-only `Tab` navigation, readable contrast, and `prefers-reduced-motion`.

---

## 8. Submission Checklist

- [ ] Public live site URL (`/` and assets return `200 OK`)
- [ ] Verified HTTP `404` on shallow & nested broken URLs on the same host
- [ ] Public GitHub/GitLab repository with runnable `README.md` (stack, local setup, 404 routing setup)
- [ ] Short project story (chosen world, what the lost destination represents, how built)
- [ ] Honest AI tool disclosure & open-source/asset credits (`CREDITS.md`)
- [ ] *(Optional)* 60-second walkthrough recording (interaction, keyboard flow, DevTools `404` check)

---

## 9. Discrepancies & Reconciliation Notes

1. **Phosphor Palette vs Frozen Concept:** `FILE 04-C` shows `#1a1a16` + `#ffcf7b` amber phosphor as *"Suggested palette tokens"* while encouraging teams to *"Pick one specific era of computing and borrow its habits as well as its colours"* and *"invent your own original lost destination"*. Our frozen 1995 beige CRT monitor with green phosphor face (`DESIGN.md`) adheres directly to the rule while avoiding copying the sample verbatim.
2. **No Extra Side-Quest Points:** Verified directly on `hax.baby/hack404` and `/problem`—side quests carry zero separate bonus points, justifying our decision to drop the backend-risking Guestbook.
3. **Netlify configuration.** The result required by the organizers is a true document 404. This project uses an unforced wildcard with `status = 404` and root-relative assets. Netlify also documents automatic custom error-page handling. [Netlify custom 404 handling](https://docs.netlify.com/manage/routing/redirects/redirect-options/#custom-404-page-handling).
