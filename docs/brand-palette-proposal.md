# Tattvik brand palette proposal

Based on the **Tattvik logo** and **icon (त)** assets.

---

## 1. Palette overview

| Role | Name | Hex | HSL (for CSS variables) | Usage |
|------|------|-----|--------------------------|--------|
| **Background (dark)** | Brand background | `#1D1F57` | `237 49% 23%` | Dark surfaces, sidebar, splash, hero base |
| **Background (mid)** | Brand background mid | `#272C6A` | `235 45% 29%` | Gradients, cards on dark |
| **Accent – magenta/purple** | Brand accent start | `#9D4EDD` | `271 76% 53%` | Gradient start, primary actions, links |
| **Accent – cyan/teal** | Brand accent end | `#00CED1` | `181 100% 41%` | Gradient end, highlights, secondary accent |
| **Gradient (vivid)** | Magenta (icon style) | `#E030E0` | `300 75% 53%` | Optional: stronger magenta in gradients |
| **Text on dark** | White | `#FFFFFF` | `0 0% 100%` | Headings, body text on dark backgrounds |
| **Text muted on dark** | Soft white | `#B8BCE0` | `235 40% 80%` | Secondary text on dark |
| **Surface (light mode)** | Card/background | `#FFFFFF` | `0 0% 100%` | Cards, sheets in light mode |
| **Border (light)** | Subtle | `#E2E4F0` | `234 30% 92%` | Borders on light surfaces |

---

## 2. Gradient definitions (from logo “त”)

- **Hero / CTA gradient:** Magenta → Cyan (left to right)  
  - Start: `#9D4EDD` (271 76% 53%)  
  - End: `#00CED1` (181 100% 41%)  
  - Use for: hero strips, primary buttons, key highlights.

- **Dark hero / splash:** Deep blue → purple-blue (matches logo background)  
  - Start: `#1D1F57`  
  - Mid: `#272C6A`  
  - End: `#2A2566` (slightly purple)  
  - Use for: full-screen splash, dark headers.

---

## 3. Suggested CSS variable names (to plug into `index.css`)

```css
/* Brand – from new logo/icon */
--brand-bg-dark: 237 49% 23%;
--brand-bg-mid: 235 45% 29%;
--brand-gradient-start: 271 76% 53%;   /* magenta/purple */
--brand-gradient-end: 181 100% 41%;   /* cyan/teal */
--brand-text-on-dark: 0 0% 100%;
--brand-text-muted-on-dark: 235 40% 80%;
--brand-primary: 271 76% 53%;         /* alias for primary actions */
--brand-accent-cyan: 181 100% 41%;
--brand-accent-purple: 271 76% 53%;
```

Existing semantic tokens (`--primary`, `--background`, etc.) can be wired to these for light/dark so the whole UI stays consistent with the new logo.

---

## 4. Where each color will be used

- **Deep blue (`--brand-bg-dark`):** Sidebar background, splash screen, dark-mode background, optional dark header.
- **Magenta → cyan gradient:** Hero sections, primary buttons, progress bars, logo mark.
- **White / soft white:** All text and icons on dark blue; primary button text.
- **Cyan / magenta alone:** Links, badges, chart series, success/highlight accents.
- **Light mode:** Keep current light backgrounds; use magenta/cyan for primary and accents so the app still reads as “Tattvik” in light theme.

---

## 5. Logo and icon usage

- **Icon (त – Big):** Use on splash, favicon, app icon, empty states.  
- **Full logo (Tattvik):** Use in header, sidebar, login, and any “brand moment.”  
- Both use the same gradient (magenta → cyan) and dark blue background for consistency.

---

Next step: **dashboard mock** using this palette for your confirmation before changing the app code.
