# UI/UX Design System — Kaya Mantra Editorial Aesthetic

A serene, luxury editorial design language inspired by a golden dawn pond, water caustics, lotus blossoms, and burnished metallic textures.

---

## 1. Color Palette

| Name | Hex | Role / Usage |
| :--- | :--- | :--- |
| **Sunrise Gold** | `#E6C9A8` | Soft highlights, warm accents, subtle backgrounds |
| **Burnt Amber** | `#C88C5D` | Primary buttons, warm focal accents, active states |
| **Celadon Green** | `#A8DADC` | Water-inspired accents, product grid tints, cool balance |
| **Misty Blush** | `#F1E3D9` | Soft section backgrounds, cards, gentle warmth |
| **Oxidized Gold** | `#8E7C68` | Muted metallic accents, borders, secondary labels |
| **Deep Bronze** | `#4A3F35` | Headings, navigation text, icons, high-contrast UI |
| **Body Umber** | `#5D5041` | Body copy and descriptions |
| **Warm Ivory (Canvas)** | `#FAF8F4` | Main page background and negative space |

---

## 2. Typography & Hierarchy

| Style | Font Family | Size | Weight / Style | Color | Example |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Title (Uppercase)** | `Playfair Display` (Serif) | `42px` | Regular, slightly tracked | `#4A3F35` | `KAYA MANTRA` |
| **Display Title (Title Case)** | `Playfair Display` (Serif) | `42px` | Regular | `#4A3F35` | `Playfair Display` |
| **Italic Subtitle** | `Playfair Display` (Serif) | `24px` | Italic | `#4A3F35` | *Luminous Echoes* |
| **Body Copy** | `Lato` (Sans-Serif) | `16px` | Regular | `#5D5041` | Fine jewelry descriptions & UI text |
| **Navigation Links** | Serif / Clean Display | `14px–16px` | Regular, generous spacing | `#4A3F35` (active highlight in gold) | `New Arrivals` · `Collections` · `Bespoke` · `Journal` · `About (Gold)` |
| **Button Labels** | `Lato` (Sans-Serif) | `12px–13px` | Regular/Medium, uppercase, letter-spaced | `#4A3F35` (outline) / `#FFFFFF` (solid) | `SHOP THE COLLECTION`, `EXPLORE` |
| **Section / Meta Labels** | `Lato` (Sans-Serif) | `11px–12px` | Bold/Uppercase, tracked | `#4A3F35` / `#8E7C68` | `COLOR PALETTE`, `TYPOGRAPHY`, `BURNISHED TEXTURES` |

### Typography Notes
- Pair high-contrast editorial serif headings (`Playfair Display`) with clean, readable sans-serif body text (`Lato`).
- Use *italic serif* for poetic subtitles, taglines, or section intros.
- Maintain generous line height and open letter spacing on uppercase titles and buttons.

---

## 3. Textures & Visual Elements

### Atmospheric Motif — *Golden Dawn Pond*
- **Water Caustics & Mist**: Translucent light refraction patterns over calm teal/celadon water softened by morning mist.
- **Lighting**: Warm, low-angle sunrise glow blending into misty blush and soft ivory.
- **Natural Forms**: Lotus petals and lily pads creating calm concentric ripples.

### Burnished Textures
1. **Hammered Gold** — Textured, hand-burnished metallic gold surface catching warm specular highlights.
2. **Warm Gemstones** — Faceted amber, citrine, and deep emerald tones resting on softly blurred earthy gold surfaces.
3. **Water Ripples** — Concentric droplets and cool celadon-blue reflective ripples for calm, tactile contrast.
4. **Draped Silk** — Soft champagne/blush silk folds adding fluidity, softness, and luxury depth.

---

## 4. UI Components

### Buttons
- **Outline (Secondary) Button**
  - Shape: Full pill (`border-radius: 9999px`)
  - Border: `1px solid #8E7C68` (or `#C88C5D`)
  - Background: Transparent / soft ivory
  - Text: Uppercase `Lato`, `#4A3F35`
  - Hover: Opaque antique gold fill (`#C88C5D`) with light text
- **Solid (Primary) Button**
  - Shape: Full pill (`border-radius: 9999px`)
  - Background: `#C88C5D` (Burnt Amber)
  - Text: Uppercase `Lato`, `#FFFFFF`
  - Hover: Slightly deeper amber/bronze tone

### Iconography
- **Style**: Elegant, thin-line monoline stroke icons (e.g., `stroke-width: 1.25px–1.5px`).
- **Color**: `#4A3F35` (Deep Bronze) or `#5D5041`.
- **Examples**: Cart, Account, Search, directional Arrow (`→`).

---

## 5. Layout & Editorial Grid

- **Canvas**: Soft warm ivory with generous whitespace and clear breathing room.
- **Navigation**: Centered horizontal top bar with understated links and subtle gold accent for the active/featured item.
- **Hero Section**: Full-width atmospheric imagery featuring warm sunrise light, water ripples, and calm focal subjects.
- **Product / Card Grid**: Clean 4-column grid over soft celadon-tinted or misty blush backdrops, paired with minimal serif/sans labels and prices below.
- **Sidebars / Reference Panels**: Clean stacked sections separated by subtle spacing rather than heavy borders or drop shadows.

---

## 6. Quick CSS Variables Reference

```css
:root {
  /* Colors */
  --color-sunrise-gold: #E6C9A8;
  --color-burnt-amber: #C88C5D;
  --color-celadon-green: #A8DADC;
  --color-misty-blush: #F1E3D9;
  --color-oxidized-gold: #8E7C68;
  --color-deep-bronze: #4A3F35;
  --color-body-umber: #5D5041;
  --color-canvas-ivory: #FAF8F4;

  /* Typography */
  --font-serif: 'Playfair Display', Georgia, serif;
  --font-sans: 'Lato', sans-serif;
  --text-title: 42px;
  --text-subtitle: 24px;
  --text-body: 16px;
}
```
