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

### B. Buddy's 1995 Computer Room (`buddy.css` — Stage 1 Implemented)
- **Stage 1 Implementation:** `site/404.html`, `site/assets/css/buddy.css`, `site/assets/js/buddy.js`, and local handcrafted SVGs under `site/assets/images/` (`keyboard.svg`, `mouse.svg`, `floppies.svg`) now render the complete opening 1995 computer room environment. See [`docs/DESIGN-RESEARCH.md`](DESIGN-RESEARCH.md) for visual principles.
- **Environment Composition:** One consistent, cohesive 2.5D room scene grounded on a continuous grained oak wooden desk (`#49372A`):
  - **Beige 1995 CRT monitor (`#C1BBA4` with warm `#DCD5BE` lamp highlight & `#8D8671` shading)** as the hero focal object, featuring top thermal vents, corner Phillips screws, deep sloped shadow-box bezel, curved `#101C14` CRT glass with subtle diagonal reflection & scanlines, lower chin controls (`BUDDY · 95`, thumbwheels, green power LED), and a matching pedestal with the `A:\` 3.5-inch floppy drive slot (`MODEL 404-B`).
  - **Expressive green phosphor pixel face (`#A8DB99` / `#DBF7D1`):** Original crisp-edge pixel character (`#buddy-face-svg`) supporting 8 reusable expression states (`asleep`, `waking`, `neutral`, `curious`, `happy`, `worried`, `corrupted`, `relieved`) plus restrained blinking disabled under `prefers-reduced-motion`.
  - **Grounded Desk & Wall Hardware:** Articulated warm tungsten **desk lamp** (`#D9AA72` / `#E9D9AD`, interactive warm/dim toggle), stack of two **3.5-inch 1.44 MB floppy disks**, **wired mechanical keyboard**, **vintage 2-button wired mouse** on mousepad, **external 28.8k dial-up modem** with 6 labeled status LEDs (`HS`, `AA`, `CD`, `OH`, `RD`, `SD`) and continuous **RJ-11 telephone cord** plugged into a wall jack, **digital desk clock displaying `04:04`** resting atop the modem, and a recessed **dark rainy night window** overlooking faint distant 2094 silhouettes.
- **Typography:** Self-hosted SIL OFL 1.1 `VT323` (CRT headers & `04:04` digits) paired with self-hosted `IBM Plex Mono` (`400`, `600`) under `/assets/fonts/` — zero runtime CDN dependencies.
- **Parameterized Emotional Lighting Arc (`data-lighting` on `.room-stage`):**
  1. **Arrival (`warm` — Stage 1 active; `dim` lamp toggle active):** Warm tungsten desk lamp glow across wood and beige plastic; restrained green CRT glow.
  2. **Conflict / Evergreen Takeover (`sterile` — prepared hook for Stage 2):** Cold clinical flat lighting.
  3. **Restoration (`morning` — prepared hook for Stage 3 Endings B & C):** Golden morning light (`#E9D9AD`).
  4. **Darker Endings (`silent` — prepared hook for Stage 3 Endings A & D):** Dimmed room and restrained stillness.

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
