# QurHealth Clean Clinical White & Warm Brown Design System

> Visual foundation, token architecture, layout grid, motion curves, accessibility rules, and component specifications for the QurHealth homepage (`public/css/tokens.css`, `base.css`, `components.css`, `sections.css`, `voice-agent.css`).

---

## 1. Visual Philosophy

- **Warm Clinical Clarity:** Pure white (`#FFFFFF`) and warm ivory (`#FAF8F5`) surfaces with `1px solid #E6DFD5` borders communicate healthcare trust, human warmth, and enterprise precision.
- **Restrained 60–30–10 Color Hierarchy:**
  - **~60% Neutrals:** `#FFFFFF` / `#FAF8F5` / `#F3EFE9` canvases and surfaces.
  - **~30% Structure & Authority:** `#1F1612` Deep Espresso primary ink, `#4A3B33` dark walnut secondary copy, plus a single Espresso contrast band (`#section-platform`) and deep roasted espresso footer (`#160F0C`).
  - **~10% Brown Accents:** `#7C3D18` Rich Chestnut (`8.5:1` contrast with white) for primary CTAs and active borders, paired with `#9A5A2E` Warm Bronze (`5.6:1` contrast with white) for eyebrows, badges, and confirmation checks.
- **Zero Sci-Fi / Generic AI Clutter:** No purple neon, no spinning conic border beams, no floating cursor aura, and no decorative fake dashboards.

---

## 2. Design Tokens (`public/css/tokens.css`)

### Color System

| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary Surface | `--base-100` | `#FFFFFF` | Hero, primary sections, card surfaces |
| Alt Band Surface | `--base-200` | `#FAF8F5` | Compliance ribbon, workflows, stakeholder stage |
| Subtle Surface | `--base-250` | `#F3EFE9` | Recessed tiles, subtle containers |
| Hairline Border | `--base-300` / `--color-border` | `#E6DFD5` | Card dividers, section rules |
| Strong Border | `--color-border-strong` | `#D1C5B4` | Secondary buttons, icon controls, drawers |
| Primary Ink | `--base-content` | `#1F1612` | Headings (`h1`–`h4`), primary labels |
| Secondary Ink | `--color-ink-secondary` | `#4A3B33` | Body paragraphs, descriptions |
| Muted Ink | `--color-ink-muted` | `#635247` | Numeric indices, subtle labels |
| Primary Action | `--color-brand` | `#7C3D18` | Primary buttons, links, active borders |
| Action Hover | `--color-brand-hover` | `#5F2D10` | Primary button hover fill |
| Action Tint | `--color-brand-tint` | `#F6EDE4` | Warm cream-sand tint, SVG & pill fills |
| Secondary Accent | `--color-teal` / `--color-teal-ink` | `#9A5A2E` / `#7C3D18` | Section eyebrows, checkmarks, highlights |
| Dark Band Accent | `--color-teal-light` / `--color-gold-soft` | `#D9A97E` / `#E2B58A` | Avatar rings, links & equalizer bars on dark espresso |
| Contrast Band Bg | `--color-navy` / `--color-obsidian` | `#1F1612` | `#section-platform`, experience card, FAB |
| Deep Footer Bg | `--color-navy-deep` | `#160F0C` | `.site-footer` |
| Dark Card Bg | `--color-dark-surface` | `#2C201B` | Platform bento cards (`#382923` hover) |
| Focus Ring (Light) | `--color-focus` | `#7C3D18` | `2.5px solid`, `3px` offset |
| Focus Ring (Dark) | `--color-focus-dark` | `#E2B58A` | Focus rings inside espresso sections & FAB |

### Typography (`Plus Jakarta Sans` + `Nunito Sans`)

```css
--font-display: 'Plus Jakarta Sans', 'Nunito Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-body: 'Nunito Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

| Token | Value | Application |
| :--- | :--- | :--- |
| `--text-h1` | `clamp(2.875rem, 5.4vw, 4.375rem)` | Hero display (`Meet Sheela`), `-0.025em` tracking |
| `--text-h2` | `clamp(1.875rem, 3vw, 2.5rem)` | Section headings, `Plus Jakarta Sans`, `balance` |
| `--text-h3` | `clamp(1.125rem, 1.35vw, 1.3125rem)` | Card & sub-section headings, `Nunito Sans` |
| `--text-lead` | `clamp(1.0625rem, 1.25vw, 1.1875rem)` | Section subtitles & hero tagline |
| `--text-body` | `1.0625rem` | Body copy (`line-height: 1.65`, `max-width: 68ch`) |
| `--text-sm` | `0.9375rem` | Feature & card copy |
| `--text-xs` | `0.8125rem` | Uppercase section eyebrows |

### Spacing, Containers, Radii & Shadows

| Category | Token | Value |
| :--- | :--- | :--- |
| Standard Container | `--container-max` | `1200px` |
| Wide Container | `--container-wide` | `1320px` |
| Horizontal Gutter | `--gutter` | `clamp(20px, 4vw, 40px)` |
| Section Padding | `--section-pad` | `clamp(64px, 6.8vw, 104px)` |
| Header Height | `--header-h` | `74px` desktop / `64px` (`<= 1099px`) |
| Radius Small | `--radius-sm` | `8px` |
| Radius Medium | `--radius-md` | `14px` |
| Radius Large | `--radius-lg` | `20px` |
| Radius Pill | `--radius-pill` | `999px` |
| Shadow XS | `--shadow-xs` | `0 1px 2px rgba(31, 22, 18, 0.04)` |
| Shadow SM | `--shadow-sm` | `0 4px 12px rgba(31, 22, 18, 0.06)` |
| Shadow MD | `--shadow-md` | `0 12px 32px rgba(31, 22, 18, 0.08)` |
| Shadow LG | `--shadow-lg` | `0 22px 48px rgba(31, 22, 18, 0.12)` |

### Motion Tokens

- **Durations:** `--m-in: 160ms`, `--m-out: 130ms`, `--m-press: 90ms`, `--m-panel: 200ms`, `--m-close: 120ms`, `--m-slide: 240ms`, `--m-image: 500ms`, `--m-image-out: 350ms`, `--dur-drawer: 260ms`.
- **Easing Curves:**
  - `--m-ease`: `cubic-bezier(0.22, 1, 0.36, 1)`
  - `--m-ease-enter`: `cubic-bezier(0.16, 1, 0.3, 1)`
  - `--m-ease-io`: `cubic-bezier(0.65, 0, 0.35, 1)`
  - `--ease-drawer`: `cubic-bezier(0.32, 0.72, 0, 1)`

---

## 3. Core Components

- **Navigation Header (`.site-header` + `.primary-nav`):** Sticky frosted white bar (`rgba(255, 255, 255, 0.94)` with `backdrop-filter: blur(12px)`), left brand mark, flush-right 9-link navigation (`#2C201B` ink, `#7C3D18` underline), collapsing to a slide-over drawer at `<= 1099px`.
- **Buttons & Signature Arrows (`.btn`, `.m-arrow`):** `min-height: 46px`, `8px` radius; `.btn--primary` (`#7C3D18` fill, `#5F2D10` hover); `.btn--secondary` (`#FFFFFF` surface + `#D1C5B4` border).
- **Ambient Media Stage (`.hero__showcase`, `.media-stage`):** Framed White & Warm Brown animated explainer video (`sheela-marketing-720.mp4` / `360.mp4`) and human home-care video (`mixkit-5820-720.mp4` / `360.mp4`) with `rgba(31, 22, 18, 0.84)` play/pause controls.
- **Interactive Workflows & Stakeholder Switcher:** Vertical Espresso-indicator stakeholder switcher (`.stakeholders__layout`) + 5 expanding white workflow cards (`01`–`05`) with Chestnut & Warm Bronze SVGs.
- **Sheela AI & Voice Drawer (`.voice-fab`, `.voice-panel`):** Deep Espresso pill FAB (`#1F1612`) opening a crisp white `416px` utility drawer (`Page Audio` + `Rx & Receipt AI`).
