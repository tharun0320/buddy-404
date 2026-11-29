# CONCEPT.md — Frozen Project Concept

**Project Name:** 404: DON'T SAVE ME  
**Tagline:** *The future forgot him. Will you?*  
**Hackathon:** haX.baby 404 Hackathon  
**Category:** Old Computer  

---

## 1. Premise

The year is **2094**.

A futuristic generative AI system called **EVERGREEN** automatically synthesizes convincing replacements for missing internet pages so users never experience dead ends.

A forgotten desktop computer manufactured in **1995**, named **BUDDY**, refuses to fabricate information. When a visitor requests a nonexistent URL on Evergreen's website, Buddy intercepts the dead end and preserves the genuine HTTP `404` error instead of allowing Evergreen to invent a plausible falsehood.

Buddy knowingly accepts the risk of permanent deletion before the visitor ever arrives.

---

## 2. Encounter & Core Player Choices

The visitor encounters Buddy inside a nostalgic 1995 computer room within `404.html`:

- Buddy reads the actual missing URL pathname and suggests a genuine destination from Evergreen's available human-authored routes (`/`, `/about/`, `/pricing/`, `/contact/`).
- If the visitor chooses to stay and continue the story voluntarily, Evergreen locates Buddy and initiates deletion.
- During the encounter, the visitor can:
  1. **Return home safely** via a genuine destination link.
  2. **Stay and rescue Buddy.**
  3. **Investigate Evergreen's fabricated page** (simulated inside `404.html` during Stage 2).

---

## 3. Hardware-Inspired Rescue Interactions (Stages 3–4)

The complete rescue sequence consists of three hardware-inspired interactions:

1. **Disk Defragmentation Puzzle:** Repair corrupted memory sectors.
2. **Dial-Up Modem Disconnect:** Sever the fictional incoming Evergreen trace/connection.
3. **1.44 MB Floppy Disk Memory Selection:** Choose which memories survive within a simplified gameplay capacity of **1,440 KB**.

### Floppy Disk Inventory

| File | Size | Notes |
| :--- | ---: | :--- |
| `PERSONALITY.SYS` | 400 KB | Optional, but visitor must be clearly warned Buddy cannot be restored without it |
| `FIRST_OWNER.BMP` | 480 KB | Memory file |
| `FIRST_BOOT.LOG` | 160 KB | Memory file |
| `DIALUP.WAV` | 320 KB | Memory file |
| `JOKES.TXT` | 80 KB | Memory file |
| `VISITOR_0404.DAT` | 640 KB | Visitor encounter memory |
| **Total** | **2,080 KB** | Exceeds 1,440 KB capacity; empty or over-capacity backups are disallowed |

### The Twist: `REASON.TXT`

- `REASON.TXT` is a separately recovered, read-only system log and **does not consume floppy disk capacity**.
- It reveals that Buddy was explicitly warned that protecting the visitor would expose him to permanent deletion, was asked `CONTINUE? [Y/N]`, and pressed **`Y`** one second before the visitor arrived.
- The emotional core is not merely that Evergreen fabricates pages, but that Buddy knowingly risked existence to protect a stranger he had never met.

---

## 4. Endings

1. **Ending A — The Last Visitor:** The visitor explicitly leaves during the attack. Buddy guides them safely home before being decommissioned. *(Early departures before the attack must not trigger Ending A.)*
2. **Ending B — I Remember You:** Both `PERSONALITY.SYS` and `VISITOR_0404.DAT` survive.
3. **Ending C — Hello, Stranger:** `PERSONALITY.SYS` survives, `VISITOR_0404.DAT` does not.
4. **Ending D — A Computer's Ghost:** Selected memory files survive, but `PERSONALITY.SYS` does not.

---

## 5. Host Website (Evergreen)

Evergreen's original human-written pages remain real, trustworthy destinations:
- `/` — Homepage (Evergreen's promise of an internet without uncertainty)
- `/about/` — About Evergreen
- `/pricing/` — Genuine, internally consistent pricing plans
- `/contact/` — Contact page (no real data collection)

Any arbitrary nonexistent URL displays Buddy's custom `404.html` while returning a genuine HTTP `404` status.

---

## 6. Frozen Privacy, State & Safety Rules

- All security threats, traces, system deletion, and AI-generated pages are purely fictional narrative simulations. Zero real surveillance, scanning, analytics, or personal data collection.
- The fictional trace progresses **only** after the visitor explicitly opts into the story.
- Closing the browser or abandoning an unfinished session must **not** create a permanent ending.
- Returning-visitor behavior (Stage 3) uses `localStorage` storing fictional game progress only.
- A visible replay control and `?fresh=1` reset **only** Buddy's game data.
- Personalized fictional timestamps use the browser's local clock; Buddy's intervention timestamp occurs **1 second before visitor arrival**.

---

## 7. Frozen Side-Quest Decisions

- **KEEP:**
  - Real route finder (`routes.js`)
  - Optional Web Audio sound with permanent visible mute control
  - Hidden terminal with ~5 commands (`HELP`, `DIR`, `TYPE HIDDEN.SYS`, `HOME`, `RESET BUDDY`)
  - Essential navigation and help text in English, Tamil, and Hindi (human-reviewed before claiming quality)
- **DEFER:**
  - Offline mode (only after core experience is complete and HTTP 404 status remains uncompromised)
- **REMOVE:**
  - Shared guestbook, database, authentication, public user-generated content
