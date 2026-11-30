# STORY.md — Narrative Progression, Timeline & Ending Rules

**Project:** 404: DON'T SAVE ME  
**Canonical Scope:** Frozen narrative specification across Stages 1–4.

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
- **Trace Start:** Strictly gated behind the visitor voluntarily opting into the story (never auto-triggered on page load).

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
