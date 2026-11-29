# VISUAL-LOCK.md — Non-Negotiable Visual Authority Specification

**Project:** 404: DON'T SAVE ME  
**Effective Stage:** Stage 1A onward  
**Visual Authority:** [`references/master-reference.png`](../references/master-reference.png) (lossless 1:1 PNG decode of [`references/master-reference-source.jpg`](../references/master-reference-source.jpg))

---

## 1. Locked Master Reference Metadata

| Property | Verified Value |
| :--- | :--- |
| **Locked Master PNG Path** | `references/master-reference.png` |
| **Locked PNG Format & Size** | PNG (`1,124,038` bytes), exact 1:1 pixel decode (zero resize/re-filter) |
| **Locked PNG SHA-256** | `CA97503117D9C6F53450D5C701A442196DFEB5432B0250FFA135B8ECD8AC2B2E` |
| **Untouched Original Upload Path** | `references/master-reference-source.jpg` |
| **Original Upload Format & Size** | JPEG / JFIF (`280,311` bytes, magic `FF D8 FF E0 00 10 4A 46`) |
| **Original Upload SHA-256** | `C4AD7CFABB2D029EB6D0A72A9E856D2CE260E4EE6723B8F013C3595DC2AE44B5` |
| **Measured Dimensions** | `1024 × 576` pixels |
| **Aspect Ratio** | `16:9` (`1.7778:1`) |
| **Annotated Production Guide** | [`references/analysis/master-annotated.png`](../references/analysis/master-annotated.png) |
| **Machine-Readable Manifest** | [`references/asset-manifest.json`](../references/asset-manifest.json) |
| **Provenance & AI Disclosure** | User-supplied approved master concept artwork generated using **ChatGPT Image Generation** during concept development (exact underlying image-generation model version not claimed; tracked honestly in [`CREDITS.md`](../CREDITS.md)). |

**Immutability Rule:** Never overwrite, crop, re-compress, or alter `references/master-reference.png` or `references/master-reference-source.jpg`.

---

## 2. Non-Negotiable Visual Lock Rules

Every coding agent, designer, and technical artist working on Stages 1B–6 **MUST** obey the following rules:

1. **Preserve the Approved Camera Framing:** Lock the slight-elevated, eye-level-to-CRT centered `16:9` desk vantage point.
2. **Preserve the Approved Environment:** Keep the exact dimly lit weathered room, dark wooden shelf with trailing pothos plant, pinned monochrome facility photo, pinned CRT technical schematic, dark pine-green Evergreen Systems fabric wall banner, November 1995 calendar (with `30` circled in red), and aged walnut/oak desk.
3. **Preserve Object Proportions & Placement:** Every object must sit at its measured coordinates in [`references/asset-manifest.json`](../references/asset-manifest.json) (`obj-01` through `obj-35`).
4. **Preserve Material Appearance & Textures:** Do not replace realistic weathered beige plastic, ceramic coffee mug glaze, bronze lamp patina, woodgrain, vintage telephone plastic, or paper textures with flat CSS/SVG drawings.
5. **Preserve Warm Cinematic Lighting:** Keep the primary upper-right incandescent desk lamp key light (`~2700K–3000K` estimated, bulb core `#FFFBE1`) pouring diagonally down-left, paired with Buddy's restrained green CRT phosphor illumination (`#89C975`–`#96E27E`) and the small red receiver LED (`#FB5F48`).
6. **Preserve Evergreen Branding:** Retain the exact 3-tier Evergreen pine emblem and typography across the wall banner (`obj-02`), CRT lower-left chin stamp (`obj-33`), ceramic coffee mug (`obj-19`), and front-left *Evergreen Operator's Manual* (`obj-29`).
7. **Preserve Buddy's Visual Identity:** Buddy's live CRT face (`obj-09`) must faithfully reproduce the reference's green pixel-art monitor-head silhouette with 3 top-left sparkle/exclamation strokes, vertical bar eyes, curved smile, subtle dark phosphor grid, and crisp green terminal text (`404: DON'T SAVE ME` / `> The page you're looking for isn't here.`).
8. **No Generic UI Redesign:** Never wrap the reference scene inside SaaS cards, modal dashboards, floating gradient bars, or unrelated chrome.
9. **No Independently Regenerated Substitute Objects:** Do not generate replacement art for static or interactive desk props without explicit human approval.
10. **No Unnecessary Decorative Additions:** **Explicitly superseded prior Stage 1 items:** Do **NOT** add a rainy window, mouse, mousepad, rain animation, or unrelated props that do not exist in `references/master-reference.png`. The locked reference supersedes all earlier Stage 1 visual proposals.
11. **Approved Telephone & Modem Rule (Owner Decision, Stage 1B Lock):** Preserve the original vintage beige desktop telephone (`obj-20`), handset (`obj-21`), and coiled cord (`obj-22`) untouched in the resting master scene. Never add a separate visible dial-up modem box to the resting desk. For future Stage 1G / Stage 4 interaction, **Option 2 is approved**: clicking/activating the telephone reveals a small fictional telephone-line connection inspection / close-up interaction without altering the resting master composition.

---

## 3. Safe Replacement Plan for Previous Code-First Stage 1 Commit (`c79ddde`)

Per Section 3, Stage 0 (`3387bcd`) remains intact and no destructive Git reset is performed. Beginning in **Stage 1B–1L**, the previous code-first SVG room implementation from commit `c79ddde` will be safely superseded in place:

| Existing File (Commit `c79ddde`) | Replacement Action in Stages 1B–1M |
| :--- | :--- |
| `site/404.html` | Replace inline SVG room markup with raster-plate + pixel-aligned live CRT & interactive hotspot DOM while preserving all Stage 0 contracts (`[data-requested-path]`, `[data-fallback-note]`, `[data-suggestions]`, `a[data-home-link]`, no-JS escape). |
| `site/assets/css/buddy.css` | Replace vector-room CSS with `16:9` coordinate-locked 2.5D stage styling, CRT curvature/reflection overlays, controlled lighting overlays, and mobile framing rules. |
| `site/assets/js/buddy.js` | Adapt expression SVG/controller to match the reference's exact pixel-monitor-head Buddy identity and Stage 1K–1L interaction hooks. |
| `site/assets/images/{keyboard,mouse,floppies}.svg` | Retire once Stage 1B–1L raster plates/extracted objects are verified and approved (do not delete prematurely in Stage 1A). |
| `tests/stage1.spec.js` | Update alongside Stage 1K–1N to test the reference-driven implementation and eliminate the `runOpeningWake()` timer race observed at `tests/stage1.spec.js:63`. |
| **Untouched Stage 0 Files** | `site/index.html`, `site/about/index.html`, `site/pricing/index.html`, `site/contact/index.html`, `site/assets/css/host.css`, `site/assets/js/routes.js`, `netlify.toml`, `preview.py`, `tests/http.spec.js`, `tests/routes.spec.js`. |
