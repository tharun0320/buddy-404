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

### B. Buddy's 1995 Computer Room (`buddy.css` — Stage 1+)
- **Stage 0 Note:** Stage 0 provides a clean, clearly marked temporary structural placeholder (`site/404.html` + baseline `buddy.css`) verifying HTTP 404 behavior, route matching, accessibility, and mobile responsiveness. Final art direction is crafted by **Claude** in **Stage 1**.
- **Environment Composition:** One consistent, cohesive 2.5D room scene:
  - **Beige 1995 CRT monitor** as the hero focal object, housing an **expressive green phosphor face** (`Buddy`) with gentle CRT scanline/vignette restraint (never illegible).
  - **Wooden desk** anchoring physical props: tactile mechanical **keyboard**, external **dial-up modem** with status LEDs, **3.5" 1.44 MB floppy disk**, and an articulated **desk lamp**.
- **Emotional Lighting Arc:**
  1. **Arrival (Warm):** Amber/tungsten desk lamp glow across warm wood and beige plastic; Buddy's green phosphor glows softly in the cozy room.
  2. **Conflict / Evergreen Takeover (Sterile):** Cold, flat white/clinical light and overly neat 2094 interface overlay intruding onto the room as Evergreen traces Buddy.
  3. **Restoration — Endings B & C (Golden Morning):** Warm sunlit morning rays breaking across the desk and bezel.
  4. **Darker Endings — Endings A & D (Restrained Silence):** Dimmed room, powered-down lamp or quiet unlit screen, minimal motion, respectful stillness.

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
