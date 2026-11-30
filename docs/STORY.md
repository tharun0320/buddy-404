# STORY.md — Narrative Progression, Timeline & Ending Rules

**Project:** 404: DON'T SAVE ME  
[The Stage 4.1 Final Screenplay](FINAL-SCREENPLAY.md) governs the shipped dialogue, visible copy and progression. The sections below retain the original story rules and the history of Stages 1–4.

---

## 1. Characters & World

- **BUDDY (1995):** An aging beige desktop CRT computer with a green phosphor face. Honest, warm, slightly eccentric, refuses to lie or hallucinate routes.
- **EVERGREEN (2094):** A sterile, overly confident generative web platform whose mission is eliminating missing links by fabricating seamless replacement pages.
- **THE VISITOR:** A traveler in 2094 who mistyped or followed a broken URL on Evergreen's site.

---

## 2. Fictional Timeline & Timestamps

- All fictional timestamps read from the browser's local clock at session start (`arrivalTime`).
- **Intervention Timestamp (`arrivalTime - 1s`):** Logged in `REASON.TXT` — Buddy presses `Y` on `CONTINUE? [Y/N]` one second before the visitor's connection resolves.
- **Arrival (`arrivalTime`):** Missing URL hits `404.html` with genuine HTTP `404`.
- **Trace gate:** Screen 05 needs 20 seconds of active visit time and an explicit acknowledgment on Screen 04. Standby, the terminal and a hidden tab pause the clock. The trace time recorded in REASON.TXT is the time the interruption actually occurs.

---

## 3. Scene Progression

### Scene 1 — Arrival in the 1995 Computer Room (Stage 1 Target)
- Visitor lands on any broken URL (e.g., `/pricng`, `/nope`, `/a/b/c`).
- Immediate helpfulness: Clear `404` explanation, safe display of requested pathname (no query/hash), conservative route suggestion if matched, and prominent Home (`/`), directory links, and back/escape options that work without JS or story opt-in.
- Buddy introduces himself on the CRT monitor and points toward the real human-written pages:
  > *"The pages people wrote are still real. Stick to those."*
- Visitor sees an optional prompt to continue talking with Buddy (or can leave safely immediately).

### Scene 2 — Voluntary Continuation & Evergreen Intrusion (Stage 2)
- Visitor explicitly chooses to continue the story.
- Optional detour: **Investigate Evergreen's fabricated page** (rendered inside `404.html` as a sterile 2094 mock destination—clearly fictional and framed inside the narrative—showing how Evergreen smoothly invents fake specs/answers instead of admitting a 404).
- Evergreen detects Buddy holding the broken route open and initiates a fictional decommission trace.
- Conflict dialogue + **Decision Point**:
  - **Leave during the attack** -> Triggers **Ending A (The Last Visitor)**.
  - **Stay and rescue Buddy** -> Enters Rescue Sequence.

### Scene 3 — Hardware Rescue Sequence (Stages 3–4)
1. **Disk Defragmentation (Stage 4):** Small, tactile sector-repair puzzle restoring corrupted memory blocks.
2. **Modem Disconnect (Stage 4):** Sever the fictional dial-up carrier so Evergreen loses lock long enough to run backup.
3. **1.44 MB Floppy Disk Selection (Stage 3):**
   - Capacity: **1,440 KB**.
   - Files:
     - `PERSONALITY.SYS` (400 KB) — Optional; explicit clear warning shown if omitted: Buddy's core identity cannot be restored without it.
     - `FIRST_OWNER.BMP` (480 KB)
     - `FIRST_BOOT.LOG` (160 KB)
     - `DIALUP.WAV` (320 KB)
     - `JOKES.TXT` (80 KB)
     - `VISITOR_0404.DAT` (640 KB)
   - Validation rules:
     - Cannot confirm backup with `0 KB` (empty).
     - Cannot exceed `1,440 KB`.
     - Valid non-empty combination up to `1,440 KB` proceeds to disk write.

### Scene 4 — `REASON.TXT` Reveal & Ending Resolution (Stage 3)
- After/during backup, the read-only system log `REASON.TXT` is recovered outside floppy capacity:
  - Shows Evergreen purge warning, Buddy's diagnostic timestamp (`arrivalTime - 1s`), and the prompt:
    ```text
    PROTECTING THIS CONNECTION RISKS PERMANENT DECOMMISSION.
    CONTINUE? [Y/N]
    > Y
    ```
- Resolves strictly into one of four endings based on player actions and saved floppy contents.

---

## 4. Ending Matrix & State Rules

| Ending | Title | Trigger Condition | Tone & Visuals |
| :--- | :--- | :--- | :--- |
| **A** | **The Last Visitor** | Visitor explicitly chooses to leave **during** the active Evergreen attack | Bittersweet farewell; Buddy routes visitor home before decommissioning |
| **B** | **I Remember You** | Rescue completed with `PERSONALITY.SYS` **AND** `VISITOR_0404.DAT` saved | Golden morning light; Buddy wakes up and remembers the visitor |
| **C** | **Hello, Stranger** | Rescue completed with `PERSONALITY.SYS` saved, **WITHOUT** `VISITOR_0404.DAT` | Golden morning light with bittersweet ache; Buddy survives, greets visitor as a stranger |
| **D** | **A Computer's Ghost** | Rescue completed with >=1 memory file saved, **WITHOUT** `PERSONALITY.SYS` | Quiet, restrained visuals; files remain, Buddy's voice is gone |

### Guardrails
- Leaving **before** the attack begins must **never** record Ending A.
- Closing the tab or abandoning mid-rescue must **never** synthesize or lock a permanent ending.
- `localStorage` stores only Buddy's fictional progress; `?fresh=1` and a visible replay button reset only Buddy's game state.

---

## 5. Hidden Terminal Specification (Stage 4)

A discoverable retro prompt supporting five documented commands (plus accessible click/keyboard shortcuts so visitors are never trapped):
1. `HELP` — Lists available commands.
2. `DIR` — Lists recoverable volume contents and real site directories.
3. `TYPE HIDDEN.SYS` — Reveals hidden lore/easter-egg diagnostics.
4. `HOME` — Navigates safely to `/`.
5. `RESET BUDDY` — Clears Buddy's `localStorage` story data and resets the experience.

---

## 6. Stage 2 implementation notes (documented additions, no frozen rule changed)

- **Trace timing (new constant).** The frozen story set no duration. Stage 2 fixes the fictional trace at `arrivalTime + 20 s`. The takeover needs both conditions: the visitor stayed through the five conversation beats **and** the trace is complete. Waiting on the page, or one beat followed by idling, never starts it (§2 "never auto-triggered").
- **Leaving before the takeover** records nothing (Stage 2 writes no storage), and the next visit is the normal opening.
- **Ending A** is only flagged in memory (`attackActive` from `removal` onward). Recording it is Stage 3 work.
- **New wording.** Intro beats 1–3 are unchanged. Stage 2 adds two conversation beats, the disturbance, the Evergreen screens, Buddy's warning, the removal beats, the decision line and the rescue-ready line. The confession reuses the frozen lines "I need to tell you something..." and "I'm sorry. I can't remember." All lines live in `SCRIPT` in `site/assets/js/story.js`.
- **Kept for Stage 3.** Nothing on screen mentions `REASON.TXT`, `CONTINUE? [Y/N]`, the pre-arrival intervention or its `arrivalTime - 1 s` timestamp. The Evergreen log shows arrival, trace completion and the current time only.

## 7. Stage 3 implementation notes

- **Inventory (unchanged, verified against §3 and CONCEPT §3).** `PERSONALITY.SYS` 400, `FIRST_OWNER.BMP` 480, `FIRST_BOOT.LOG` 160, `DIALUP.WAV` 320, `JOKES.TXT` 80, `VISITOR_0404.DAT` 640 = 2,080 KB on a 1,440 KB disk. Integer KB only. Personality + visitor = 1,040 KB; adding the owner = 1,520 KB (80 KB over).
- **Rescue.** Help Buddy → "What do we do?" → Buddy points at the Buddy v0.1 disk → the visitor selects it (desk hotspot, mobile room control or the CRT's *Select backup disk*; all one `buddy:floppy-requested` event) → backup utility → WRITE BACKUP → fictional copy → *Open REASON.TXT* → *Close REASON.TXT* → ending.
- **REASON.TXT** uses the frozen prompt: "PROTECTING THIS CONNECTION RISKS PERMANENT DECOMMISSION. CONTINUE? [Y/N] > Y". Timestamps: `arrival - 1 s` (Y pressed by Buddy), `arrival`, and the moment the trace actually completed (later than arrival + 20 s if standby or a hidden tab delayed it). It is read-only, costs no disk space and appears in every rescue outcome.

| Ending | Exact condition | Presentation |
| :--- | :--- | :--- |
| A — The Last Visitor | A plain left-click/Enter on a genuine link (Home, suggestion, directory) during `removal` → `backup`, before WRITE BACKUP. Not on reload, tab close, new-tab clicks or earlier scenes. | Navigation proceeds immediately. Next missing URL: silent room, no face, "Legacy recovery offline. The last visitor was routed home safely." |
| B — I Remember You | Valid backup with `PERSONALITY.SYS` **and** `VISITOR_0404.DAT` | Morning light, restored LED, Buddy wakes: "…Hello? Oh—it's you. You stayed." Return: "You came back. I remember you." |
| C — Hello, Stranger | Valid backup with `PERSONALITY.SYS`, without `VISITOR_0404.DAT` | Morning light, Buddy wakes curious and treats the visitor as a stranger. Return: "Hello, stranger. Are you lost?" |
| D — A Computer's Ghost | Valid backup without `PERSONALITY.SYS` | Silent light, no face, no speech: only the saved files listed. Return: "A:\BUDDY.BAK · NO ONE ANSWERS". |

- **Persistence.** One key, `buddy404.outcome`: `{ schemaVersion: 1, completedEnding, selectedMemoryIds, hasCompletedRescue }`. B/C/D are written when WRITE BACKUP commits; A only by the departure above. Invalid records are removed and ignored; blocked storage only disables persistence.
- **Reset.** `?fresh` (removed from the address after use) or *Replay story*. Both remove only `buddy404.outcome`.

## 8. Stage 4 additions (no frozen rule changed)

- **Sound** only follows the story: Evergreen chimes at the disturbance and takeover, a low distorted tone at the removal, floppy clicks at the backup and during the copy, a restored chord for Ending B and a neutral startup for Ending C. The fan hum stops for REASON.TXT, the recovered log and Ending D. Nothing depends on hearing it.
- **Terminal** (opening, conversation, endings and returning screens only): `HELP`, `DIR`, `STATUS`, `ABOUT`, `RESET BUDDY` (asks for YES). It never mentions REASON.TXT until the visitor has read it, and it pauses the story while open.
- **Telephone** (rescue and backup only): the inspection lists the desk telephone as idle and a separate Evergreen network line; *Disconnect Evergreen line* earns Buddy's thanks. It changes no ending.
- **Interrupted revelation.** B–D records now carry the REASON.TXT times (`log`) and `revealed`. If the visitor leaves after WRITE BACKUP without opening the log, the next missing URL offers *Read REASON.TXT* (original times, requested page shown as "A MISSING PAGE") before *Replay story*.
- **Ending A next visit:** "LAST OPERATION: SUCCESSFUL / VISITOR ROUTED HOME SAFELY. / BUDDY: OFFLINE." Navigation is still immediate.
- **Languages.** Recovery essentials in English, Tamil and Hindi (drafts, unreviewed). Buddy's lines stay English and the Tamil/Hindi screens say so.
- **Deferred:** the defragmentation mini-game (scope decision, ADR-030), guestbook and offline mode.
