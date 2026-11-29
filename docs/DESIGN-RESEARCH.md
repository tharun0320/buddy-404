# DESIGN-RESEARCH.md — Focused Visual & Craft Research (Stage 1)

**Date:** 29 November 2026  
**Scope:** Timeboxed reference study informing the original 1995 computer room environment, hardware anatomy, typography, lighting, and Buddy's character design. *(References are studied strictly for craft principles; zero layouts, artwork, characters, or interfaces are copied.)*

---

## 1. Indie Desk-Framed & Environmental Games

| Reference | Core Principle Extracted | Application to *404: DON'T SAVE ME* |
| :--- | :--- | :--- |
| ***Papers, Please*** | **Tactile desk framing as narrative container.** Physical objects arranged at a single fixed vantage point carry utility and emotion without floating HUD clutter. | Keep one fixed, grounded wooden desk framing Buddy's CRT monitor, floppy disks, keyboard, mouse, and external modem in one consistent 2.5D plane. |
| ***Inscryption* (Act 1)** | **Localized warm chiaroscuro directs emotional focus.** A single warm light source creates intimacy around the center table while letting room edges fall into moody atmosphere. | Anchor room illumination to the left-side articulated desk lamp (`#D9AA72` / `#E9D9AD`) casting a clear warm cone across Buddy's beige bezel and woodgrain, paired with Buddy's restrained green CRT glow (`#A8DB99`). |
| ***Hypnospace Outlaw*** | **Screen-within-a-world identity.** The vintage monitor itself feels lived-in and personal rather than a sterile modern card wearing a retro skin. | Place Buddy's face, dialogue, requested URL readout, and route recovery directly inside the recessed curved CRT glass cavity so the UI *is* the computer's screen. |
| **Classic 1990s Point-and-Click Adventures** | **Environmental storytelling through quiet props.** Non-intrusive objects (clock, rainy window, disks, modem) communicate time, isolation, and future agency before a player clicks anything. | Include the `04:04` desk clock, dark rainy window, 3.5" floppy disks, and external dial-up modem with subtle hover/focus inspection cues—setting up Stages 2–4 organically. |

---

## 2. Authentic 1995 Computer Hardware Anatomy

1. **Beige CRT Monitor Casing:**
   - Molded ABS plastic in warm industrial bone/beige (`#C1BBA4`) that ages softly toward warmer ivory highlights (`#D8D1BA`) and muted taupe-olive shadows (`#8E8873`).
   - Deep sloped front bezel framing a subtly curved 4:3 glass tube, creating an authentic interior shadow lip and subtle diagonal specular reflection from the room's desk lamp.
   - Structural honesty: top/side thermal ventilation louvers, subtle mold-seam lines, recessed screws, embossed model plate (`BUDDY · 95`), recessed power rocker + domed green power LED, and brightness/contrast thumbwheels.
2. **Desktop Pedestal & 3.5-Inch Floppy Drive (`A:\`):**
   - Horizontal mail-slot drive opening with contrasting charcoal/taupe mechanical eject button and amber activity LED directly beneath the monitor.
   - Standalone 3.5" floppy disks on the desk showing beveled rigid shell, sliding brushed-metal shutter, corner write-protect notch, and ruled handwritten paper label (`1.44 MB`).
3. **External Dial-Up Modem & Cabling:**
   - Ribbed charcoal-and-beige external desktop modem housing a crisp horizontal LED row (`HS`, `AA`, `CD`, `OH`, `RD`, `SD`) with quiet standby illumination and a dark RJ-11 telephone cord looping neatly toward the wall jack.
4. **Input Peripherals:**
   - Sculpted mechanical keyboard with stepped beige keycap rows (darker modifier keys, lighter alphanumeric cluster, spacebar, `NUM/CAPS/SCRL` LEDs, coiled rear cord) and a classic 2-button wired ball mouse on a dark fabric mat.

---

## 3. Typography & Material Lighting Decisions

- **CRT Display (`VT323`, SIL OFL 1.1, self-hosted WOFF2):** Modeled after DEC VT320 CRT terminal glyphs—immediately conveys authentic 1990s phosphor character for Buddy's greeting header, clock readout, and terminal chrome without runtime CDN requests.
- **CRT Interface & Paths (`IBM Plex Mono`, SIL OFL 1.1, self-hosted WOFF2):** Crisp, readable monospace geometry that stays sharp down to `360px` mobile screens for requested pathnames, route suggestions, and escape actions.
- **Lighting Architecture for Multi-Stage Reuse:** Room lighting is parameterized via CSS custom properties (`--lamp-intensity`, `--crt-glow`, `--room-wall`, `--window-tint`) keyed by `data-lighting` (`warm`, `dim`, and future `sterile` / `morning` / `silent` states) so Stages 2–4 transform the room mood without rebuilding the environment.

---

## 4. Character Design Principles for Buddy

- Buddy must read immediately as a **warm, protective, slightly old-fashioned 1995 desktop protagonist**, not a flat box with cartoon eyes and not a clone of any copyrighted screen character.
- Built on an original crisp phosphor pixel grid (`shape-rendering="crispEdges"`) with structured eye highlights, expressive brows/lids, subtle cheek pixels, and modular mouth states supporting 8 reusable expressions (`asleep`, `waking`, `neutral`, `curious`, `happy`, `worried`, `corrupted`, `relieved`).
- Motion restraint: calm infrequent blinking, gentle wake transition on load (never blocking Home or 404 clarity), subtle slow rain streaks outside the window, and complete static grace under `prefers-reduced-motion: reduce`.
