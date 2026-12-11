# QurHealth Clean Clinical Healthcare Design System

> Visual foundation, token architecture, layout grid, motion curves, accessibility rules, and component specifications for the QurHealth homepage (`public/css/tokens.css`, `base.css`, `components.css`, `sections.css`, `voice-agent.css`).

---

## 1. Visual Philosophy

- **Clinical Clarity First:** Pure white (`#FFFFFF`) and ice-slate (`#F8FAFC`) surfaces with `1px solid #E2E8F0` borders communicate healthcare trust and operational rigor.
- **Restrained 60–30–10 Color Hierarchy:**
  - **~60% Neutrals:** `#FFFFFF` / `#F8FAFC` / `#F1F5F9` canvases and surfaces.
  - **~30% Structure & Authority:** `#0F172A` Navy primary ink, `#334155` secondary copy, plus a single Clinical Navy contrast band (`#section-platform`) and deep navy footer (`#0B1120`).
  - **~10% Healthcare Accents:** `#0369A1` Ocean Blue (`6.0:1` contrast on white) for primary CTAs and active controls, paired with `#0F766E` Medical Teal (`5.4:1` contrast on white) for eyebrows, badges, and confirmation checks.
- **Zero Sci-Fi / Generic AI Clutter:** No purple neon, no spinning conic border beams, no floating cursor aura, and no decorative fake dashboards.

---

## 2. Design Tokens (`public/css/tokens.css`)

### Color System

| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary Surface | `--base-100` | `#FFFFFF` | Hero, primary sections, card surfaces |
| Alt Band Surface | `--base-200` | `#F8FAFC` | Compliance ribbon, workflows, stakeholder stage |
| Subtle Surface | `--base-250` | `#F1F5F9` | Recessed tiles, subtle containers |
| Hairline Border | `--base-300` / `--color-border` | `#E2E8F0` | Card dividers, section rules |
| Strong Border | `--color-border-strong` | `#CBD5E1` | Secondary buttons, icon controls, drawers |
| Primary Ink | `--base-content` | `#0F172A` | Headings (`h1`–`h4`), primary labels |
| Secondary Ink | `--color-ink-secondary` | `#334155` | Body paragraphs, descriptions |
| Muted Ink | `--color-ink-muted` | `#475569` | Numeric indices, subtle labels |
| Primary Action | `--color-brand` | `#0369A1` | Primary buttons, links, active borders |
| Action Hover | `--color-brand-hover` | `#075985` | Primary button hover fill |
| Action Tint | `--color-brand-tint` | `#EFF6FF` | Hero radial sky wash, soft SVG fills |
| Secondary Accent | `--color-teal` / `--color-teal-ink` | `#0F766E` | Section eyebrows, checkmarks, highlights |
| Dark Band Accent | `--color-teal-light` | `#2DD4BF` | Avatar rings & equalizer bars on navy |
| Contrast Band Bg | `--color-navy` / `--color-obsidian` | `#0F172A` | `#section-platform` & active tab indicator |
| Deep Footer Bg | `--color-navy-deep` | `#0B1120` | `.site-footer` |
| Dark Card Bg | `--color-dark-surface` | `#1E293B` | Platform bento cards (`#263449` hover) |
| Focus Ring (Light) | `--color-focus` | `#0369A1` | `2.5px solid`, `3px` offset |
| Focus Ring (Dark) | `--color-focus-dark` | `#38BDF8` | Focus rings inside navy sections & FAB |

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
| Shadow XS | `--shadow-xs` | `0 1px 2px rgba(15, 23, 42, 0.04)` |
| Shadow SM | `--shadow-sm` | `0 4px 12px rgba(15, 23, 42, 0.06)` |
| Shadow MD | `--shadow-md` | `0 12px 32px rgba(15, 23, 42, 0.08)` |
| Shadow LG | `--shadow-lg` | `0 22px 48px rgba(15, 23, 42, 0.12)` |

### Motion Tokens

- **Durations:** `--m-in: 160ms`, `--m-out: 130ms`, `--m-press: 90ms`, `--m-panel: 200ms`, `--m-close: 120ms`, `--m-slide: 240ms`, `--m-image: 500ms`, `--m-image-out: 350ms`, `--dur-drawer: 260ms`.
- **Easing Curves:**
  - `--m-ease`: `cubic-bezier(0.22, 1, 0.36, 1)`
  - `--m-ease-enter`: `cubic-bezier(0.16, 1, 0.3, 1)`
  - `--m-ease-io`: `cubic-bezier(0.65, 0, 0.35, 1)`
  - `--ease-drawer`: `cubic-bezier(0.32, 0.72, 0, 1)`

---

## 3. Core Components

### Navigation Header (`.site-header` + `.primary-nav`)
- Sticky frosted glass bar (`rgba(255, 255, 255, 0.94)` with `backdrop-filter: blur(12px)` and bottom hairline border).
- Brand logo anchored left; 9-item navigation menu aligned flush right (`HOME`, `SHEELA`, `FOR`, `HEALTHCARE WORKFLOWS`, `EVENT`, `ABOUT US`, `NEWS`, `BLOG`, `CONTACT US`), collapsing to a slide-over drawer at `<= 1099px`.
- Scroll reading progress bar (`#scroll-progress`) pinned at top edge.

### Buttons & Signature Arrows (`.btn`, `.m-arrow`)
- Minimum height `46px` (`>= 44px` touch target), `8px` radius, `1.5px` border, `whitespace: nowrap`.
- `.btn--primary`: `#0369A1` fill with `#FFFFFF` ink, hovers to `#075985` with `-1.5px` Y lift; `:active` compresses `scale(0.985)`.
- `.btn--secondary`: `#FFFFFF` fill with `#CBD5E1` border and `#0F172A` ink.
- `.m-arrow`: SVG arrow icon whose stem expands and head shifts `+4px` on hover or keyboard focus.

### Ambient Media Stage (`.hero__showcase`, `.media-stage`)
- Clean bordered light video frame (`padding: 10px`, `#F8FAFC` shell, `1px` border) with header bar (`sheela.webp` icon + `Sheela` / `QurHealth`) and bottom-right accessible `[data-video-toggle]` button (`aria-pressed` Play/Pause).
- Selects `720p` on desktop and `360p` on `<= 640px` viewports after layout settles (`public/js/media.js`), pausing automatically under `prefers-reduced-motion: reduce`.

### Interactive Workflows & Stakeholder Switcher
- **Stakeholder Switcher (`.stakeholders__layout`):** Left-hand vertical tablist (`role="tablist"`) with sliding Navy active pill indicator (`.stakeholders__indicator`), keyboard arrow support, `01 / 07` counter, and paired clinical imagery (`object-position: center 20%`).
- **Workflow Gallery (`.workflows__grid`):** 5 clean white flex-expanding cards (`01`–`05`) with light `#0369A1` / `#0F766E` technical line SVGs and expandable copy on hover/focus/click.

### Sheela AI & Voice Drawer (`.voice-fab`, `.voice-panel`)
- Fixed bottom-right Navy pill FAB (`#0F172A`, `min-height: 44px`, animated equalizer bars when active) opening a `416px` crisp white utility drawer (`Page Audio` read-aloud controls + `Rx & Receipt AI` structured analyzer & Q&A).

---

## 4. Accessibility & Responsive Standards
- **WCAG 2.1 AA Verified:** `0` critical/serious `axe-core` violations at `1440px` and `375px`; single `<h1>`, semantic `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>` landmarks, skip link (`.skip-link`), and `>= 44px` touch targets on mobile.
- **Reduced Motion:** Under `@media (prefers-reduced-motion: reduce)`, all CSS reveal transforms settle immediately, animations/transitions drop to `0.01ms`, and ambient videos stay paused.
