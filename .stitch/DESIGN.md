---
name: Aashish Pahwa — Profile
colors:
  background: '#f5f2ea'
  on-background: '#0f1f1a'
  surface: '#f5f2ea'
  surface-container-lowest: '#ffffff'
  surface-container: '#ffffff'
  on-surface: '#0f1f1a'
  primary: '#c9f558'
  on-primary: '#0f1f1a'
  secondary: '#0f1f1a'
  on-secondary: '#ffffff'
  tertiary: '#c6c9ff'
  outline: '#0f1f1a'
  outline-variant: '#d4d7d6'
typography:
  display-lg:
    fontFamily: Eczar
    fontSize: 84px
    fontWeight: '800'
    lineHeight: 82.32px
    letterSpacing: -1.26px
  headline-md:
    fontFamily: Eczar
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 28.6px
    letterSpacing: -0.26px
  body-base:
    fontFamily: Mukta
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 27.2px
    letterSpacing: normal
  ui-label:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.04em
spacing:
  unit: 4px
rounded:
  DEFAULT: 0px
  pill: 50%
---

# Design System: Aashish Pahwa — Profile

> **Extraction Note:** This design system was extracted from a live rendered URL (`https://aashishpahwa.com/profile`) rather than source code. Values trace directly to computed styles, CSS custom properties, and the rendered desktop screenshot (`.stitch/live-url-screenshot.png`). Unobserved states (hover/focus transitions, responsive breakpoints, and semantic error/success colors) are marked as unknown.

## 1. Visual Theme & Atmosphere

The page pairs an editorial, high-contrast **Neo-Brutalist** reading surface with a playful **retro pixel-art narrative rail**. A warm, unbleached paper backdrop (`#f5f2ea`) anchors the canvas, giving generous breathing room around crisp white content cards (`#ffffff`) framed by sharp, squared-off `0px` corners and solid Deep Forest Ink (`#0f1f1a`) borders.

Rather than soft blurred drop shadows, elevation is expressed through hard, zero-blur offset ink shadows (`2px`, `3px`, and `5px`), while Electric Acid Lime (`#c9f558`) acts as a high-voltage highlighter for active navigation states, primary CTAs, circular floating controls, and portrait framing. Heavy, expressive `Eczar` display serifs (`84px`) establish unmistakable editorial authority alongside clean `Mukta` body prose (`17px`).

- **Brand Assets Observed:** Favicon (`https://aashishpahwa.com/favicon.ico`), Open Graph image (`https://aashishpahwa.com/assets/og/profile.jpg?v=mxepqzjx`), and an inline pixel-art sprite/path illustration along the left rail.

---

## 2. Color Palette & Roles

### Primary Foundation
- **Warm Paper (`#f5f2ea`, `--paper`):** Root page background and ambient reading canvas.
- **Crisp White (`#ffffff`, `--surface`):** Elevated card surfaces (such as the `Koso` and `Feedough` venture cards) and floating speech/callout boxes.
- **Deep Forest Ink (`#0f1f1a`, `--ink`, `--shadow`, `--on-accent`):** Primary text, headings, solid button fills, `1px–2px` borders, and zero-blur offset drop shadows.

### Accent & Interactive
- **Electric Acid Lime (`#c9f558`, `--accent`):** Primary highlight and interactive accent—used on the active top navigation item, the primary `"Download as PDF"` CTA button, the circular portrait offset ring, and the floating `"Chat"` action button.
- **Soft Periwinkle Sky (`#c6c9ff`, `--sky`):** Secondary pastel accent defined in root custom properties.
- **Link Text (`#0f1f1a`):** Default anchor ink color matching primary text.

### Typography & Text Hierarchy
- **Primary Ink (`#0f1f1a`):** Used for `h1`, `h2`, metric figures, and `17px` body copy.
- **Hairline Neutral (`#d4d7d6`, `--hair`):** Used for subtle `1px` horizontal and vertical dividers (such as the 3-column metrics strip).

### Functional States
- **Hover / Focus / Disabled / Error / Success / Warning:** *Unknown* (not directly observable from a single-state live URL capture; verify against source or interactive inspection).

---

## 3. Typography Rules

### Hierarchy & Weights
- **Display (`Eczar`, `"Noto Serif Devanagari"`, Georgia, serif — `--font-display`):**
  - Hero `<h1>`: `84px`, weight `800`, line-height `82.32px` (`0.98`), tight negative tracking `-1.26px`.
  - Section / Metric `<h2>`: `26px`, weight `700`, line-height `28.6px`, tracking `-0.26px`.
- **Body (`Mukta`, `"Noto Sans Devanagari"`, system-ui, sans-serif — `--font-text`):**
  - Body prose: `17px`, weight `400`, generous line-height `27.2px` (`1.6`), normal tracking.
- **UI & Micro-Labels (`Inter`, system-ui, sans-serif — `--font-ui`):**
  - Scale tokens observed: `--t-1: 11px`, `--t0: 12px`, `--t1: 14px`, `--t2: 16px`, `--t3: 20px`.
- **HUD / Condensed Display (`Anton`, Impact, `"Arial Narrow"`, sans-serif — `--font-hud`):**
  - Defined in root custom properties for condensed/HUD-style callouts.

### Spacing Principles
- Base recurring spacing increments center on **`4px` / `8px` / `12px` / `16px` / `22px`–`24px` / `32px`–`36px`**, with `96px` vertical section breathing room.
- Letter-spacing tokens: `--trk: 0.04em`, `--trk-wide: 0.12em`.
- Motion easing token: `--ease: cubic-bezier(0.2, 0.8, 0.2, 1)`.

---

## 4. Component Stylings

### Buttons
- **Primary / Highlighted Action (`"Download as PDF"`):** Sharp, squared-off `0px` corners, Electric Acid Lime (`#c9f558`) fill, Deep Forest Ink (`#0f1f1a`) text and border, with a hard offset shadow (`2px 2px 0 #0f1f1a` / `3px 3px 0 #0f1f1a`).
- **Secondary Dark Action (`"Book a call"`, `"Instagram"`, `"Email"`):** Sharp `0px` corners, solid Deep Forest Ink (`#0f1f1a`) fill, crisp white text.
- **Floating Circular Action Buttons (bottom-right `"Chat"` & `"Game"`):** Perfect circle (`border-radius: 50%`, `padding: 0px`), Electric Acid Lime (`#c9f558`) or Deep Forest Ink (`#0f1f1a`) fill with crisp outline.

### Cards & Containers
- **Venture / Content Cards (`Koso`, `Feedough`):** Sharp `0px` corners, Crisp White (`#ffffff`) background, `22px 24px 24px` padding, solid `#0f1f1a` border, and hard neo-brutalist offset card shadow (`--shadow-card: 5px 5px 0 #0f1f1a`).
- **Callout / Speech Bubbles:** Crisp White (`#ffffff`) fill, sharp `0px` corners, solid `#0f1f1a` border with `--shadow-small` (`2px 2px 0 #0f1f1a`).
- **Portrait Avatar:** Circular (`50%`) crop paired with an offset Electric Acid Lime (`#c9f558`) crescent/backdrop.

### Navigation
- **Top Bar:** Centered, compact single-line text links (`Profile`, `Trainer`, `Speaker`, `Builder`, `Hustler`, `Tools`) sitting directly on the `#f5f2ea` paper canvas. The active item (`Profile`) is enclosed in a sharp-cornered Electric Acid Lime (`#c9f558`) box with a `1px` `#0f1f1a` border.

### Inputs & Forms
- *Unknown* (no form inputs were rendered on the `/profile` route).

---

## 5. Layout Principles

### Grid & Structure
- **Asymmetric Two-Rail Composition:** A fixed-width left visual rail featuring a vertical pixel-art grass/dirt path and character sprite alongside a wide right-hand editorial column.
- **Editorial Column Sections:**
  1. Compact centered top navigation bar
  2. Profile header (circular portrait + `84px` display name + 3-line bio + horizontal action button row)
  3. 3-column metrics strip separated by `1px` `#d4d7d6` hairlines (`Millions`, `120+`, `10,000+`)
  4. 2-column venture/project card grid (`24px` internal padding, `5px 5px 0 #0f1f1a` hard shadows)

### Whitespace Strategy
- Generous outer margins around the right-hand editorial column against the `#f5f2ea` paper backdrop, contrasted with crisp `1px` hairline dividers and dense, well-structured bulleted lists inside each card.

### Alignment & Visual Balance
- Left-aligned editorial typography throughout the profile header, metrics strip, and cards; centered top navigation; floating circular utility buttons anchored to the bottom-right corner.

### Responsive Behavior & Touch
- *Unknown* (only the desktop `1440x900` state was captured).

---

## 6. Design System Notes for Stitch Generation

### Language to Use
Describe the aesthetic as **"warm paper neo-brutalist editorial with retro pixel-art accents"**: emphasize unbleached warm paper (`#f5f2ea`), sharp squared-off `0px` card corners, zero-blur hard ink shadows (`#0f1f1a`), heavy `Eczar` editorial serif headings, and high-contrast Electric Acid Lime (`#c9f558`) highlights.

### Color References
- **Warm Paper** (`#f5f2ea`) for backgrounds
- **Crisp White** (`#ffffff`) for card surfaces
- **Deep Forest Ink** (`#0f1f1a`) for typography, borders, and hard offset shadows
- **Electric Acid Lime** (`#c9f558`) for active states, primary CTAs, and circular floating buttons
- **Hairline Neutral** (`#d4d7d6`) for subtle metric dividers

### Component Prompts
- *"A neo-brutalist venture card on a warm paper (#f5f2ea) background with a crisp white (#ffffff) surface, sharp 0px corners, solid #0f1f1a border, 5px 5px 0 #0f1f1a hard offset shadow, Eczar bold heading, and Mukta bulleted list."*
- *"A centered single-line top navigation bar on #f5f2ea paper with Inter 14px labels and an Electric Acid Lime (#c9f558) sharp-bordered active pill."*
- *"A 3-column KPI strip separated by 1px #d4d7d6 hairlines with oversized 800-weight Eczar figures in #0f1f1a."*

### Incremental Iteration
- Keep all card and rectangular button corners strictly `0px`; reserve `50%` circular geometry for avatars and floating utility buttons.
- Preserve the contrast between the warm `#f5f2ea` canvas and pure `#ffffff` card interiors so hard `#0f1f1a` offset shadows read cleanly.
