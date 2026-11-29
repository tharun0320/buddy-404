# DESIGN.md — Art Direction & Visual Identity Specification

**Project:** 404: DON'T SAVE ME  
**World:** Old Computer (haX.baby `FILE 04-C`) — Original 1995 Desktop Room Interpretation  
**Creative Lead (Stage 1+):** Claude  

---

## 1. Core Creative Direction

The 404 experience is an **original independent 2.5D point-and-click adventure** set inside a quiet, lived-in **1995 computer room**, contrasting against Evergreen's sterile **2094 corporate web** on the host pages (`/`, `/about/`, `/pricing/`, `/contact/`).

---

## 2. Two Distinct Visual Systems

### A. Evergreen Host Website (`host.css` — Stage 0)
- **Purpose:** Believable, restrained, trustworthy supporting pages written before Evergreen's AI takeover.
- **Visual Character:** Clean editorial light surface, high-contrast neutral ink, muted botanical/slate accent, generous whitespace, calm typographic hierarchy, simple grid/table pricing.
- **Intentional Restraint:** Supporting pages are intentionally quiet so Buddy's 404 world feels like stepping behind the curtain into another era.

### B. Buddy's 1995 Computer Room (`buddy.css` — Superseded by Stage 1A Art-First Reference Lock)
- **Visual Authority Supersession (Stage 1A):** The earlier code-first SVG room built in commit `c79ddde` did not meet visual expectations and is superseded by an **art-first, reference-driven 2.5D raster + live-CRT workflow** locked to [`references/master-reference.png`](../references/master-reference.png) (`1024 × 576`, `16:9`).
- **Authoritative Visual Blueprint Docs:**
  - [`docs/VISUAL-LOCK.md`](VISUAL-LOCK.md) — Non-negotiable preservation rules & safe replacement plan for `c79ddde`.
  - [`docs/ASSET-INVENTORY.md`](ASSET-INVENTORY.md) — Detailed camera, lighting, material, and 35-object breakdown with measured coordinates and sampled hex values.
  - [`docs/ASSET-PRODUCTION.md`](ASSET-PRODUCTION.md) — Gated Stages 1A–1N production pipeline.
  - [`docs/VISUAL-ACCEPTANCE.md`](VISUAL-ACCEPTANCE.md) — Reference overlay, pixel-diff, and human approval verification gates.
- **Locked Physical Elements (Strictly From `references/master-reference.png`):**
  - Aged beige **Evergreen Systems CRT monitor** (`obj-07`–`obj-13`, `obj-33`) with yellow Buddy doodle **sticky note** (`obj-14`) overlapping its upper-right bezel corner.
  - **Buddy's pixel-art CRT monitor-head face** (`obj-09`) with 3 top-left sparkle strokes, vertical bar eyes, curved smile, subtle grid, and glowing green phosphor terminal text (`obj-10`, `#89C975`–`#96E27E`).
  - **Upper-right brushed-bronze desk lamp** (`obj-23`, `obj-24`, bulb `#FFFBE1`) casting warm `~2700K–3000K` light diagonally down-left across the **November 1995 calendar** (`30` circled in red, `obj-25`), cream **Evergreen coffee mug** (`obj-18`/`obj-19`), **vintage push-button telephone + handset + coiled cord** (`obj-20`–`obj-22`), **black `"Buddy v0.1"` 3.5" floppy disk** (`obj-26`/`obj-27`), and aged **mechanical keyboard** (`obj-17`).
  - Left desk & wall context: burnt-orange **`PM 4 04` flip clock** (`obj-15`) atop dark receiver/tape deck (`obj-16`, red LED `#FB5F48`), **Evergreen Operator's Manual** (`obj-29`), wire **pen holder** (`obj-30`), hanging **pothos plant** (`obj-05`), wooden shelf (`obj-06`), facility photo (`obj-03`), CRT schematic drawing (`obj-04`), and **Evergreen Systems cloth banner** (`obj-02`).
  - **Removed from scope (not in reference):** Window, rain animation, and computer mouse.

---

## 3. Anti-AI-Slop Rules & Originality Guardrails

Every visual deliverable must avoid generic AI-generated tropes:
- No excessive multi-stop neon/purple/cyan gradients.
- No decorative glassmorphism (`backdrop-filter: blur`) cards stacked over blurred orbs.
- No identical rounded SaaS card grids or generic bento dashboards.
- No random floating glowing orbs, confetti, or gratuitous badge soup.
- No oversized generic display headings detached from physical craft.
- No inconsistent AI-generated bitmap collages—use crisp, unified handcrafted SVG/CSS geometry and tactile shading.
- No unmotivated idle loops; respect `prefers-reduced-motion` throughout.
- **Do not copy third-party interfaces or hackathon samples verbatim** (neither `98.css` Windows chrome nor haX.baby's `Side B` / `Lunar` / `Clover Lane` specimens).

---

## 4. Usability & Accessibility Floor

- **First-Screen Clarity:** Even before any interaction, the `404` status, requested pathname, human explanation, route suggestion (when confident), and real `<a href="/">` escape link must be unmistakably clear.
- **Mobile (`360px`) & Desktop (`1440px`):** Responsive layout ensuring the CRT monitor and recovery controls fit comfortably without horizontal scrolling or tiny tap targets (`>= 44px`).
- **Keyboard & Screen Reader Parity:** Every prop, dialogue option, hardware puzzle control, and terminal action must be reachable by `Tab` / `Enter` / `Arrow` keys with crisp `:focus-visible` indicators and `aria-live="polite"` narrative updates.
- **Silent by Default:** Zero audio plays on page load; Stage 4 audio requires explicit user toggle and displays a permanent mute control.

## 5. Stage 1O — Buddy's CRT is the interface

The live glass holds the recognizable opening face, the original 404 title and explanation, the requested path, Home, Stay and talk, and genuine Evergreen destinations. Flat phosphor controls and underlined directory commands follow the existing VT323 typography. The former lower greeting was removed because it competed with the glass and persisted during later dialogue.

The approved desktop and mobile camera formulas, curved aperture, sticky note, lighting and room artwork carry forward. The desktop default uses the CRT and a 30 px Readable view dock. When standby blanks the glass, the same dock holds the 404 message and genuine recovery links. The physical switch stays in place in the default desktop view.

The mobile close-up keeps the canonical opening face and message. Native controls move below the CRT and use at least 44×44 CSS px targets. In sufficiently tall portrait views from 390 CSS px, the current conversation line can occupy the glass while touch choices stay below. Smaller and short views put that same line above the touch choices. Readable view places the single terminal and dialogue into the larger exterior layout.

### Stage 1O.1 — Buddy comes first

The opening gives the traced face more space, keeps the original title and short 404 line, and offers Return home, Stay with Buddy, and one genuine suggestion when available. The desktop opening face grows from 114 to 138 master pixels wide, at its original aspect ratio. The locked master uses 148 pixels. The opening after a matching typo uses Buddy's happy expression. An unmatched path keeps the curious expression and the usual escape.

In conversation a 106-master-pixel face, the current approved line and the current choice occupy the glass. Home stays available, while the opening copy and suggested link yield to the conversation. On mobile the same recovery panel uses paired choices and an underlined link with 44 px touch targets. The pathname and native Evergreen directory are secondary through Readable view or Directory and page details. The room, glass, lighting and camera are the accepted foundation.
