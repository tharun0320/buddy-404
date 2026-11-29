# ASSET-INVENTORY.md — Detailed Visual Analysis & 35-Object Inventory

**Reference Analyzed:** `references/master-reference.png` (`1024 × 576`, `16:9`)  
**Annotated Guide:** [`references/analysis/master-annotated.png`](../references/analysis/master-annotated.png)  
**Machine-Readable Manifest:** [`references/asset-manifest.json`](../references/asset-manifest.json)

> **Measurement Discipline:** Pixel coordinates `(x, y, w, h)` and sampled RGB hex values are **directly measured** from `references/master-reference.png`. Focal length, color temperature (Kelvin), physical depth, and unseen hidden surfaces are **artistic estimates** clearly labeled as such.

---

## 1. Film-Set Visual Analysis

### A. Camera & Perspective (Estimated + Measured)
- **Camera Position & Viewing Angle (Estimated):** Seated human desk-height vantage point slightly above the keyboard plane, centered horizontally on the CRT monitor (`x ≈ 522 px`), looking straight into the screen with minimal tilt.
- **Apparent Focal Length & Perspective (Estimated):** Natural `~35mm–45mm` full-frame equivalent — gentle, believable 1-point perspective converging slightly behind the CRT center without wide-angle barrel distortion.
- **Depth Planes:**
  - **Background (`zIndex 10–26`):** Dark weathered wall (`obj-01`), Evergreen fabric banner (`obj-02`), facility photograph (`obj-03`), CRT technical drawing (`obj-04`), wooden shelf & stacked media (`obj-06`), November 1995 calendar (`obj-25`), trailing plant (`obj-05`), partially occluded left/right beige hardware boxes (`obj-34`, `obj-35`).
  - **Middle Ground (`zIndex 30–56`):** Wooden desk surface (`obj-31`), vintage receiver/tape base (`obj-16`) supporting the burnt-orange `PM 4 04` flip clock (`obj-15`), hero vintage CRT monitor (`obj-07`–`obj-13`) with yellow Buddy doodle sticky note (`obj-14`), cream Evergreen coffee cup (`obj-18`, `obj-19`), beige push-button desktop telephone + handset + coiled cord (`obj-20`–`obj-22`), and far-left wire pen holder (`obj-30`).
  - **Foreground (`zIndex 58–80`):** Aged mechanical keyboard centered across the lower frame (`obj-17`), front-left *Evergreen Operator's Manual* (`obj-29`), front-right black 3.5-inch `"Buddy v0.1"` floppy disk (`obj-26`, `obj-27`), far-right stacked dark storage cases (`obj-28`), overhanging bronze desk lamp upper-right (`obj-23`, `obj-24`), and shallow-DOF soft dark foreground desk roll-off (`obj-32`).

### B. Lighting & Sampled Color Temperature
- **Primary Key Light (Upper-Right Desk Lamp, `obj-23`/`obj-24`):** Warm incandescent bulb centered at `(906, 126)` (sampled peak `#FFFBE1`, core `#F9EED0`, estimated `~2700K–3000K`). Casts strong diagonal warm light down-left across the calendar, sticky note (`#FFC984`), monitor right bezel (`#BD7A36`), ceramic mug rim (`#FFF2BB`), telephone handset (`#73411E`), right numpad, floppy shutter (`#D39456`), and walnut desk sheen (`#975D2F`).
- **Secondary Emissive Accent (CRT Phosphor, `obj-08`–`obj-10`):** Restrained glowing phosphor green (`#89C975` face peak, `#96E27E` headline peak) over deep dark tinted glass (`#0C0D06`–`#0F1B09`), subtly illuminating the inner sloped bezel edges without washing out the room.
- **Micro-Emissive Hardware Accents:** CRT lower-right green power indicator bar (`obj-12`, `#98B235`) and left audio receiver red indicator LED (`obj-16`, `#FB5F48`).
- **Shadows & Falloff:** Deep warm-umber ambient shadows (`#3F2419` -> `#120902`) frame the left wall, shelf underside, and bottom lens edge, giving authentic chiaroscuro depth while keeping every prop silhouette legible.

### C. Materials & Visual Identity
- **Hardware Surfaces:** Scuffed, aged yellowed ABS plastic on the CRT and keyboard; curved dark phosphor glass with subtle grid/scanlines; brushed-bronze painted metal lamp dome; burnt-orange molded flip-clock casing; speckled glazed ceramic mug; matte black floppy shell + brushed silver shutter; weathered clothbound manual; matte aged paper calendar and sticky note; fine wire mesh pen cup; dark-walnut horizontal woodgrain.
- **Consistent Brand World:** The 3-tier pine emblem + **EVERGREEN SYSTEMS** identity recurs cohesively on the wall banner (`obj-02`), CRT chin (`obj-33`), mug (`obj-19`), and manual (`obj-29`). The wall calendar marks **November 1995** with **30** circled in red ink (`#753420`).

---

## 2. Critical Discrepancy Report — Telephone vs Dial-Up Modem (Section 9)

**Observation from `references/master-reference.png`:**
- The right side of the desk contains a **classic beige push-button desktop telephone (`obj-20`)**, its **cradled handset (`obj-21`)**, and a **coiled beige spiral handset cord (`obj-22`)** looping onto the desk.
- There is **NO clearly identifiable standalone external dial-up modem box or separate RJ-11 wall-jack cable** visible in the approved master image. (On the left under the flip clock sits a dark vintage audio receiver/tape deck `obj-16` with a red LED, and partially occluded beige hardware boxes `obj-34`/`obj-35` sit behind the CRT.)

**Approved Resolution (Project Owner Decision — Locked in Stage 1B for Future Stage 1G / Stage 4):**
- **Option 2 APPROVED:** Preserve the original beige push-button telephone (`obj-20`), cradled handset (`obj-21`), and coiled cord (`obj-22`) untouched in the resting master scene. Never add a separate visible external dial-up modem box to the approved resting desk.
- During future **Stage 1G / Stage 4**, implement a small fictional telephone-line connection inspection / close-up interaction triggered from the telephone without altering the resting room composition. *(Not implemented during Stage 1B.)*

---

## 3. Complete 35-Object Inventory & Rendering Methods

| # | Asset ID | Object Name | Measured Bounds `(x, y, w, h)` | zIndex | Sampled Hex | Production Method | Interactive? |
| :--- | :--- | :--- | :--- | ---: | :--- | :--- | :--- |
| 01 | `obj-01-bg-wall` | Background wall | `(0, 0, 1024, 420)` | 10 | `#3F2419`, `#482510` | **A.** Preserved master | No |
| 02 | `obj-02-evergreen-banner` | Evergreen wall banner | `(595, 0, 253, 118)` | 15 | `#16140B`, `#4A2F1F` | **A.** Preserved master | No |
| 03 | `obj-03-bg-photo` | Background photograph | `(213, 24, 119, 115)` | 15 | `#3F2419`, `#60361B` | **A.** Preserved master | No |
| 04 | `obj-04-tech-drawing` | Technical wall drawing | `(371, 0, 182, 99)` | 15 | `#60361B`, `#3F2419` | **A.** Preserved master | No |
| 05 | `obj-05-hanging-plant` | Hanging plant | `(0, 0, 258, 318)` | 22 | `#120902`, `#583B11` | **A.** Preserved master | No |
| 06 | `obj-06-shelving-equipment` | Shelving & background equipment | `(0, 62, 202, 196)` | 18 | `#120902`, `#3F2419` | **A.** Preserved master | No |
| 07 | `obj-07-crt-casing` | Vintage CRT monitor casing | `(326, 98, 392, 332)` | 40 | `#412513`, `#60361B`, `#BD7A36` | **A.** Preserved master (+ cleaned CRT glass plate) | Yes (frame) |
| 08 | `obj-08-crt-bezel-glass` | Monitor bevel & curved glass | `(376, 136, 298, 221)` *(Stage 1C curved clip `378,137,292,217`)* | 45 | `#0C0D06`, `#0F1B09` | **D.** Curved SVG-clipped live HTML viewport inside cleaned glass | Yes (primary) |
| 09 | `obj-09-buddy-face` | Buddy's digital face | `(444, 170, 143, 98)` | 48 | `#89C975`, `#6B9B5C` | **D.** Live crisp pixel SVG inside CRT *(Stage 1K)* | Yes |
| 10 | `obj-10-crt-text` | CRT phosphor text | `(400, 277, 256, 52)` | 49 | `#96E27E`, `#89C975` | **D.** Live semantic DOM text/controls inside CRT *(Stage 1K)* | Yes |
| 11 | `obj-11-crt-vents` | Monitor ventilation slots | `(544, 382, 100, 27)` | 41 | `#60361B`, `#1C0C04` | **A.** Preserved master | No |
| 12 | `obj-12-crt-power-led` | Monitor power indicator | `(653, 382, 38, 15)` *(Stage 1C spill bay `656,383,34,11`; bar `666,387,16,4.5`)* | 50 | `#98B235`, `#A6B749` | **E.** Reusable 5-state CSS LED overlay (`normal/standby/off/error/restored`) | State-driven |
| 13 | `obj-13-crt-buttons` | Monitor physical buttons *(3 keys)* | `(652, 396, 40, 14)` *(Btn 1 `655..664`, Btn 2 `665..678`, Btn 3 `679..691`, `y 396..406`)* | 50 | `#BD7A36`, `#60361B` | **A.** Preserved master + semantic `<button>` on center key (Btn 2); Btn 1 & 3 decorative | Btn 2 interactive |
| 14 | `obj-14-sticky-note` | Sticky note (Buddy doodle) | `(651, 116, 71, 68)` *(left edge `653,115 -> 658,172`)* | 55 | `#FFC984`, `#A26122` | **A.** Preserved directly in `room-base.webp` via curved CRT clipPath (zero raster duplication) | Yes (inspect later) |
| 15 | `obj-15-flip-clock` | Flip clock (`PM 4 04`, permanently frozen) | `(69, 252, 187, 92)` | 38 | `#532008`, `#916646` | **A.** Verified preserved static asset in `room-base.webp` (Stage 1E, `0` changed px; no overlay) | No (static prop) |
| 16 | `obj-16-clock-base-unit` | Equipment underneath clock | `(44, 332, 249, 116)` | 35 | `#1C0C04`, `#FB5F48` | **A.** Verified preserved static asset (Stage 1E, `0` changed px; red indicators steady) | No |
| 17 | `obj-17-keyboard` | Vintage mechanical keyboard | `(258, 433, 540, 100)` *(hit polygon `292,434 746,433 795,503 795,527 263,530 262,505`)* | 60 | `#75431C`, `#5C2D0E` | **A.** Verified preserved (Stage 1F, `0` changed px) + invisible `<button>` hotspot (`hotspots.css`, dev harness only) | Yes (Stage 4, `buddy:terminal-requested`) |
| 18 | `obj-18-coffee-cup` | Coffee cup *(aged glazed ceramic, warm cream)* | `(753, 335, 113, 110)` | 52 | `#FFF2BB`, `#975623` | **A.** Verified preserved static asset in `room-base.webp` (Stage 1D, `0` changed px; no extraction) | No (static prop) |
| 19 | `obj-19-cup-logo` | Evergreen logo on cup | `(785, 360, 38, 45)` | 53 | `#47290C` | **A.** Verified preserved, integral to coffee cup (`18`) (Stage 1D, `0` changed px) | No |
| 20 | `obj-20-telephone` | Vintage desktop telephone | `(846, 302, 178, 120)` | 44 | `#73411E`, `#552707` | **A.** Verified preserved (Stage 1G, `0` changed px) + invisible `<button>` hotspot, polygon `851,328 868,312 900,304 950,302 990,307 1023,318 1023,398 962,398 962,416 951,421 946,434 905,434 884,420 872,398 869,360 862,348 851,346` (dev harness only) | Yes (Stage 4, `buddy:connection-requested`) |
| 21 | `obj-21-handset` | Telephone handset | `(848, 302, 176, 66)` | 46 | `#73411E`, `#FFF2BB` | **A.** Verified preserved, cradled, not extracted (Stage 1G, `0` changed px) | Part of `20` hotspot |
| 22 | `obj-22-phone-cord` | Telephone coiled cable | `(859, 348, 100, 89)` | 47 | `#975623`, `#552707` | **A.** Verified preserved handset cord, not extracted or animated (Stage 1G, `0` changed px) | Part of `20` hotspot |
| 23 | `obj-23-desk-lamp` | Desk lamp | `(827, 0, 197, 285)` | 70 | `#3B1F14`, `#BD7A36` | **A.** Preserved master + lamp-head `<button>` hotspot, polygon `826,117 833,104 843,81 862,58 884,46 889,40 948,40 954,48 972,74 980,104 983,137 978,143 930,145 884,137 842,126 829,120` (Stage 1I, dev harness only) | Yes (`buddy:lamp-requested`) |
| 24 | `obj-24-lamp-bulb-light` | Lamp bulb & illumination | `(830, 114, 152, 32)` | 72 | `#FFFBE1`, `#F9EED0` | **A.** baked bulb + **E.** `lighting.css` presets `warm`/`dim`/`sterile`/`morning`/`silent` (warm = 0 px changed) | Yes (states) |
| 25 | `obj-25-calendar` | November 1995 calendar | `(786, 134, 139, 162)` | 20 | `#4F301F`, `#753420` | **A.** Preserved master | No |
| 26 | `obj-26-floppy-disk` | 3.5" floppy disk (`Buddy v0.1`) | `(798, 447, 145, 83)` | 62 | `#5C371E`, `#D39456` | **A.** at rest (baked) + **B.** `floppy-disk.webp` (lossless, alpha, polygon `828.3,448.7 934.8,464.1 940.5,468.4 942,476 918,526 798,512`) + **C.** `desk-patch-floppy.webp` when lifted (Stage 1H) | Yes (Stage 3, `buddy:floppy-requested`) |
| 27 | `obj-27-floppy-label` | Floppy disk label (`Buddy v0.1`) | `(816, 479, 96, 41)` | 63 | `#B97B45` | **A.** Original handwriting, integral to `floppy-disk.webp` (not redrawn) | No |
| 28 | `obj-28-storage-cases` | Stacked storage cases | `(949, 395, 75, 99)` | 58 | `#1C0C04`, `#552707` | **A.** Preserved master | No |
| 29 | `obj-29-operator-manual` | Evergreen operator manual | `(0, 432, 260, 144)` | 64 | `#975C32`, `#46230E` | **A.** Preserved master | No |
| 30 | `obj-30-pen-holder` | Pen holder & writing instruments | `(0, 322, 86, 128)` | 56 | `#1C0C04`, `#75431C` | **A.** Preserved master | No |
| 31 | `obj-31-wooden-desk` | Wooden desk | `(0, 400, 1024, 176)` | 30 | `#975D2F`, `#57220C`, `#46230E` | **A.** Preserved master (+ **C.** desk patch under `26`) | No |
| 32 | `obj-32-foreground-shadows` | Foreground shadows & DOF edge | `(0, 520, 1024, 56)` | 80 | `#46230E`, `#1C0C04` | **A.** Preserved master | No |
| 33 | `obj-33-crt-evergreen-logo` | Evergreen Systems monitor logo | `(353, 379, 92, 27)` | 42 | `#412513`, `#16140B` | **A.** Preserved master (integral to `07`) | No |
| 34 | `obj-34-bg-left-chassis` | Background beige tower (left) | `(271, 194, 62, 218)` | 26 | `#412513`, `#1C0C04` | **A.** Preserved master | No |
| 35 | `obj-35-bg-right-chassis` | Background beige box (right) | `(699, 245, 38, 164)` | 26 | `#BD7A36`, `#482510` | **A.** Preserved master | No |

## Stage 1J — Static Environment Verification

All remaining static objects are **verified preserved static assets** inside `room-base.webp` (original pixels; no extraction, hotspot, animation or object-specific filter): `obj-01`–`obj-06`, `obj-11` CRT vents, `obj-14` sticky note (Stage 1C clip occlusion kept), `obj-25` calendar (1995 · NOVEMBER · 30 circled), `obj-28`–`obj-35`. Each region: `0` changed px master vs `room-base-clean.png` outside the authorized CRT mask, `0` clean vs `room-base.webp`, `0` WebP vs a fresh warm browser render. Evidence: `references/analysis/stage1j/`.

**Environment description (for Stage 1L assembly):** "An old computer rests on a wooden desk beneath a warm lamp. A November 1995 calendar hangs on the wall, and a flip clock is frozen at 4:04 PM. A telephone, keyboard and a floppy disk labelled Buddy v0.1 surround the monitor."

## Stage 1K — Buddy's Live Display

- `obj-09` face: live SVG from `site/assets/js/buddy-face.js`, integer pixel rects traced from the master (viewBox `440,168 148×100`); eight expressions share one head. 99.4% of the original's lit pixels are within 1 px of the recreation.
- `obj-10` text: live DOM `404: DON'T SAVE ME` / `> The page you're looking for isn't here.` in self-hosted VT323 (`buddy-display.css`).
- Both render inside the Stage 1C curved viewport (z 17 above the Stage 1I grade); the room outside the viewport and the sticky-note paper stay pixel-identical.
