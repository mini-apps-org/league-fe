# Design system

A reusable token standard for web apps built with **Tailwind CSS 4** and **shadcn/ui**. It fixes
the _names_ and _relationships_ of every design token. Each project supplies only a handful of
values through its config, and in the common case only its **colour seeds**.

Companion documents:

- [README_SEMANTIC_COLORS.md](README_SEMANTIC_COLORS.md): why the colour model works this way,
  and how seeds become scales.
- [README_THEME_DISTRIBUTION.md](README_THEME_DISTRIBUTION.md): shipping the system as a package
  and configuring it per project.
- [README_DESIGN_SYSTEM_USAGE.md](README_DESIGN_SYSTEM_USAGE.md): the working guide: which
  token to pick for each element, status badges, replacing raw sizes, and the PR checklist.
- [README_SPACING_TYPOGRAPHY.md](README_SPACING_TYPOGRAPHY.md): applying the spacing and type
  tokens of §6 and §7: which step goes where, control sizes, page layout, type hierarchy and
  overflow.

## Contents

1. [Two projects, one system](#1-two-projects-one-system)
2. [Principles](#2-principles)
3. [Colour scales](#3-colour-scales)
4. [Semantic colours](#4-semantic-colours)
5. [Component tokens](#5-component-tokens)
6. [Typography](#6-typography)
7. [Spacing and layout](#7-spacing-and-layout)
8. [Radius](#8-radius)
9. [Elevation](#9-elevation)
10. [Dark mode](#10-dark-mode)
11. [Contrast contract](#11-contrast-contract)
12. [Using tokens](#12-using-tokens)
13. [Adding or changing a token](#13-adding-or-changing-a-token)
14. [Project checklist](#14-project-checklist)
15. [League theme](#15-league-theme)
16. [Theme in React and the style guide](#16-theme-in-react-and-the-style-guide)
17. [Not covered yet](#17-not-covered-yet)

## 1. Two projects, one system

The running example in all three documents: **Project A** and **Project B** use this system.
They share every component, every token name, every size. **Only the colour theme differs.**

| Project | Brand | Accent | Greys        |
| ------- | ----- | ------ | ------------ |
| A       | Blue  | Amber  | Cool (slate) |
| B       | Teal  | Violet | Warm (stone) |

What is the same and what differs:

```text
                       Project A                       Project B
                 ┌─────────────────────┐         ┌─────────────────────┐
 config          │ seeds: blue, amber, │         │ seeds: teal, violet,│   ◀── differs
                 │ slate, …            │         │ stone, …            │
                 └──────────┬──────────┘         └──────────┬──────────┘
                            ▼ generate                      ▼ generate
 scales          │ --brand-1 … -12     │         │ --brand-1 … -12     │   ◀── differs
 (light + dark)  │ = blues             │         │ = teals             │       (values only)
                 └──────────┬──────────┘         └──────────┬──────────┘
                            └───────────────┬───────────────┘
                                            ▼
 semantic        │ --primary = var(--brand-9) … the same block, from the package │ ◀── same
 component       │ --sidebar-primary = var(--primary) …                          │ ◀── same
 typography,     │ text-title, px-gutter, rounded-card, shadow-md …              │ ◀── same
 spacing, radius │                                                               │
 components      │ <Button>, <Sidebar> (shadcn CLI), <StatusBadge> (registry) …  │ ◀── same
```

So `<Button>` written once renders blue in A and teal in B, in light and dark, with the same
contrast guarantees, and neither project's CSS mentions a hex outside its generated scales.

| Layer                                  | A vs B          | Where it lives                            |
| -------------------------------------- | --------------- | ----------------------------------------- |
| Seeds                                  | **Different**   | Each project's `design-system.config.ts`  |
| Scales (`--brand-1` …)                 | **Different**   | Each project's generated CSS              |
| Semantic tokens (`--primary` …)        | Same            | The package                               |
| Component tokens                       | Same            | The package                               |
| Typography, spacing, radius, elevation | Same (defaults) | The package                               |
| Components                             | Same            | shadcn CLI + the system's shadcn registry |

**Where components come from.** The package ships tokens, CSS, the provider and the CLI, but no
components. Each project gets its UI from two copy-in sources, so the code is identical in A and
B and only the tokens it reads differ:

- **Stock shadcn components** from the shadcn CLI, unedited. They read the semantic tokens.
- **Shared custom components** (for example `StatusBadge`, which maps a tone to its tokens) from
  a shadcn registry hosted in the design-system repo:
  `pnpm dlx shadcn add https://<registry-host>/r/status-badge.json`.

Copy-in keeps components out of `node_modules`, so Tailwind sees their classes without an
`@source` line, and a project can adopt a component update when it chooses. See
[README_THEME_DISTRIBUTION.md §5.1](README_THEME_DISTRIBUTION.md#51-shared-components).

A project _may_ also override fonts, spacing or radius (each section below shows the config
key), but the A/B case needs none of that.

How to read the tables below:

| Column       | Meaning                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| **Contract** | Fixed by the system; the same in A and B. Changing it is a breaking change.   |
| **Default**  | What the system ships. A and B both keep it unless they have a reason not to. |
| **Config**   | The key a project sets in `design-system.config.ts` to override a default.    |

## 2. Principles

### 2.1 Three tiers

```text
 Scale (primitive)          Semantic                       Component
 per project, per theme     the contract                   one component family
┌────────────────────┐    ┌───────────────────────────┐   ┌──────────────────────────┐
│ --brand-1 … -12    │──▶ │ --primary    = brand-9    │──▶│ --sidebar-primary        │
│ --danger-1 … -12   │    │ --destructive = danger-9  │   │ --chart-1                │
│ --neutral-1 … -12  │    │ --background = neutral-1  │   └──────────────────────────┘
│ --<scale>-contrast │    │ …                         │
└────────────────────┘    └───────────────────────────┘
  A ≠ B                     A = B                          A = B
  :root + .dark             :root only                     :root only
  no utility                bg-primary, text-…             bg-sidebar-primary, …
```

| Tier      | Declared in      | Tailwind utility      | Changes per theme | A vs B    | Read by                        |
| --------- | ---------------- | --------------------- | ----------------- | --------- | ------------------------------ |
| Scale     | `:root`, `.dark` | No                    | Yes               | Different | Semantic tokens only           |
| Semantic  | `:root`          | Yes (`@theme inline`) | No                | Same      | Components, call sites, shadcn |
| Component | `:root`          | Yes (`@theme inline`) | No                | Same      | One component family           |

### 2.2 Rules

1. **The step number carries the meaning.** Step 9 is the solid fill of every scale, in both
   themes, in A and in B. A project changes what a step looks like, never what it means.
2. **Call sites use semantic tokens only.** A scale step, a hex or a Tailwind palette colour
   (`blue-600`) never appears in a `className`. That is what lets B reuse A's components.
3. **The semantic block is written once,** in the package. Dark mode swaps the scales (§10); the
   mapping does not move.
4. **Scales are named by role** (`brand`, `danger`), not by hue (`blue`, `red`). A's brand is
   blue and B's is teal, and both are `--brand-*`.
5. **Every documented pair passes the contrast contract (§11)** in both themes, in every project.
6. **CSS is the source of truth.** Tailwind 4 builds utilities from `@theme`. TypeScript holds
   token _names_ as types where code needs them, never values.
7. **shadcn names are kept.** `background`, `foreground`, `card`, `popover`, `primary`,
   `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `sidebar-*` and
   `chart-*` are what stock shadcn components read, so they work unedited.
8. **shadcn's `accent` is the neutral hover surface,** not a brand colour. The brand accent is
   `highlight`.
9. **Extend Tailwind's defaults; don't redefine the ones primitives depend on.** New type roles
   sit beside `text-sm`; they don't change it.
10. **Sizes are in `rem`, never `px`.** Font sizes, letter spacing (`em`), spacing,
    layout widths and heights, radius and shadow offsets are all authored in `rem`; line heights
    are unitless ratios (§6.3). A `px` value
    in these documents appears only as a reading aid in parentheses, measured at the browser
    default of 16px. Why:
    - `rem` follows the user's browser font-size setting, so the whole UI scales for users who
      need larger text (WCAG 1.4.4, resize text). `px` ignores that setting.
    - Every size is a multiple of one root, so a project can make its UI denser or roomier by
      changing `spacing.base` alone.
    - Never change the root size (`html { font-size: 62.5% }` and similar). It breaks the
      user's setting, which is the point of using `rem`.

    The one exception: **border, ring and outline widths** (`border`, `ring-1`, `ring-3`,
    `outline-2`) stay in `px`, so hairlines stay crisp at any zoom. They come from Tailwind
    utilities; use those and don't author widths. Media queries need nothing: Tailwind's
    breakpoints are already in `rem`.

## 3. Colour scales

### 3.1 The scales and their seeds

Seven scales, each generated from one seed. This is the **only table where A and B differ.**

| Scale       | Feeds role              | Config            | Project A seed         | Project B seed         |
| ----------- | ----------------------- | ----------------- | ---------------------- | ---------------------- |
| `neutral`   | surfaces, text, borders | `seeds.neutral`   | `#64748b` slate (cool) | `#78716c` stone (warm) |
| `brand`     | `primary`, `ring`       | `seeds.brand`     | `#2563eb` blue         | `#0f766e` teal         |
| `highlight` | `highlight`             | `seeds.highlight` | `#f59e0b` amber        | `#7c3aed` violet       |
| `success`   | `success`               | `seeds.success`   | `#15803d` green        | `#15803d` green        |
| `warning`   | `warning`               | `seeds.warning`   | `#f59e0b` amber        | `#d97706` dark amber   |
| `danger`    | `destructive`           | `seeds.danger`    | `#dc2626` red          | `#e11d48` rose         |
| `info`      | `info`                  | `seeds.info`      | `#0369a1` sky          | `#2563eb` blue         |

Notes on the example:

- A's `highlight` and `warning` share amber. They stay separate tokens, so B can make
  `highlight` violet while keeping `warning` amber.
- B's `info` is blue; A's `brand` is blue. That's fine: roles never compare across projects.
- Status seeds (`success`, `warning`, `danger`) usually stay close to the conventional hues in
  every project. Users read green/amber/red as meaning, not branding.

Each scale has steps `1`–`12` plus `contrast`, as CSS variables `--<scale>-<step>` and
`--<scale>-contrast`, in a light set (`:root`) and a dark set (`.dark`).

### 3.2 What each step is for (contract)

| Step       | Job                         | Typical use                                  |
| ---------- | --------------------------- | -------------------------------------------- |
| 1          | App background              | Page                                         |
| 2          | Subtle background           | Cards, sidebar, striped rows                 |
| 3          | Element background          | Chips, soft badges, selected row             |
| 4          | Element background, hovered | Hover on step 3                              |
| 5          | Element background, active  | Pressed / selected on step 3                 |
| 6          | Subtle border               | Dividers, card edges                         |
| 7          | Decorative border, stronger | Hover border, emphasised divider             |
| 8          | Control border, focus       | Input edges, focus ring: meets 3:1 on step 1 |
| 9          | Solid                       | Buttons, filled badges, dots: the purest hue |
| 10         | Solid, hovered              | Hover on step 9                              |
| 11         | Low-contrast text           | Secondary text, coloured text                |
| 12         | High-contrast text          | Body text, headings                          |
| `contrast` | Text on step 9              | White, or a dark step for light hues         |

`brand-9` is A's blue button and B's teal button. `brand-3` is A's pale-blue selected row and
B's pale-teal selected row. Same job, different look.

Steps are never hand-edited one at a time: change the seed, regenerate, re-check §11. See
[README_SEMANTIC_COLORS.md](README_SEMANTIC_COLORS.md) for how generation works.

### 3.3 Other per-project colour values

| Value         | Config         | Default                             | Notes                                                                                        |
| ------------- | -------------- | ----------------------------------- | -------------------------------------------------------------------------------------------- |
| Scrim opacity | `scrim`        | light `0.45`, dark `0.6`            | Generated into `--scrim-color`: neutral-12 at the light opacity; black at the dark opacity   |
| Card surface  | `surface.card` | light `neutral-1`, dark `neutral-2` | Generated into `--surface-card`. Dark lifts cards one step because shadows barely show there |
| Neutral tint  | `neutralTint`  | `0` (pure grey)                     | `0`–`1`: how far greys lean to the brand hue                                                 |

## 4. Semantic colours

**Contract: identical in A and B.** Every row maps to a step; no row has a per-project value.

### 4.1 Neutral: surface, text, border

| Token                  | Step                      | Utility                     | Use for                            |
| ---------------------- | ------------------------- | --------------------------- | ---------------------------------- |
| `background`           | `neutral-1`               | `bg-background`             | Page                               |
| `card`                 | `surface.card`            | `bg-card`                   | Cards, tables, sheets              |
| `popover`              | → `card`                  | `bg-popover`                | Menus, selects, popovers           |
| `sidebar`              | `neutral-2`               | `bg-sidebar`                | App sidebar                        |
| `muted`                | `neutral-3`               | `bg-muted`                  | Sunken areas, chips, table header  |
| `secondary`            | → `muted`                 | `bg-secondary`              | Secondary button                   |
| `accent`               | `neutral-4`               | `bg-accent`                 | Neutral hover / focus in menus     |
| `border`               | `neutral-6`               | `border-border`             | Dividers, card and table edges     |
| `input`                | `neutral-8`               | `border-input`              | Form control edges (meets 3:1)     |
| `muted-foreground`     | `neutral-11`              | `text-muted-foreground`     | Secondary text, meta, placeholders |
| `foreground`           | `neutral-12`              | `text-foreground`           | Body text, headings                |
| `card-foreground`      | → `foreground`            | `text-card-foreground`      | Text on `card`                     |
| `popover-foreground`   | → `foreground`            | `text-popover-foreground`   | Text on `popover`                  |
| `secondary-foreground` | → `foreground`            | `text-secondary-foreground` | Text on `secondary`                |
| `accent-foreground`    | → `foreground`            | `text-accent-foreground`    | Text on `accent`                   |
| `scrim`                | `scrim-color` (generated) | `bg-scrim`                  | Overlay behind dialogs and sheets  |

### 4.2 Colour roles

Six roles, each with the same eight tokens:

| Role          | Scale       | Use for                                                | Not for                              |
| ------------- | ----------- | ------------------------------------------------------ | ------------------------------------ |
| `primary`     | `brand`     | Main action, links, selection, active navigation       | Status                               |
| `highlight`   | `highlight` | Brand accent: marks, emphasis, featured items          | Status (use `warning`, `success`, …) |
| `success`     | `success`   | Complete, saved, paid, positive result                 | Primary actions                      |
| `warning`     | `warning`   | In progress, pending, needs attention, reversible risk | Errors that block the user           |
| `destructive` | `danger`    | Errors, delete actions, cancelled                      | Hints that aren't errors             |
| `info`        | `info`      | Neutral notices, tips, "new" markers                   | Anything that needs action           |

The eight tokens of a role `x` reading scale `<s>`:

| Token               | Step           | Utility                  | Use for                               |
| ------------------- | -------------- | ------------------------ | ------------------------------------- |
| `x`                 | `<s>-9`        | `bg-x`, `text-x`         | Solid fill, icons, dots               |
| `x-hover`           | `<s>-10`       | `hover:bg-x-hover`       | Solid fill, hovered                   |
| `x-foreground`      | `<s>-contrast` | `text-x-foreground`      | Text and icons on `x`                 |
| `x-soft`            | `<s>-3`        | `bg-x-soft`              | Soft badge / banner background        |
| `x-soft-hover`      | `<s>-4`        | `hover:bg-x-soft-hover`  | Soft background, hovered              |
| `x-soft-foreground` | `<s>-11`       | `text-x-soft-foreground` | Text on `x-soft`                      |
| `x-border`          | `<s>-6`        | `border-x-border`        | Edge of a soft badge / banner         |
| `x-text`            | `<s>-11`       | `text-x-text`            | Coloured text on a neutral background |

All 48, spelled out:

| Role          | Solid         | Hover               | On solid                 | Soft               | Soft hover               | On soft                       | Border               | Text               |
| ------------- | ------------- | ------------------- | ------------------------ | ------------------ | ------------------------ | ----------------------------- | -------------------- | ------------------ |
| `primary`     | `primary`     | `primary-hover`     | `primary-foreground`     | `primary-soft`     | `primary-soft-hover`     | `primary-soft-foreground`     | `primary-border`     | `primary-text`     |
| `highlight`   | `highlight`   | `highlight-hover`   | `highlight-foreground`   | `highlight-soft`   | `highlight-soft-hover`   | `highlight-soft-foreground`   | `highlight-border`   | `highlight-text`   |
| `success`     | `success`     | `success-hover`     | `success-foreground`     | `success-soft`     | `success-soft-hover`     | `success-soft-foreground`     | `success-border`     | `success-text`     |
| `warning`     | `warning`     | `warning-hover`     | `warning-foreground`     | `warning-soft`     | `warning-soft-hover`     | `warning-soft-foreground`     | `warning-border`     | `warning-text`     |
| `destructive` | `destructive` | `destructive-hover` | `destructive-foreground` | `destructive-soft` | `destructive-soft-hover` | `destructive-soft-foreground` | `destructive-border` | `destructive-text` |
| `info`        | `info`        | `info-hover`        | `info-foreground`        | `info-soft`        | `info-soft-hover`        | `info-soft-foreground`        | `info-border`        | `info-text`        |

How the same token resolves in each project:

| Token                  | Project A (light)          | Project B (light)      |
| ---------------------- | -------------------------- | ---------------------- |
| `primary`              | blue `brand-9`             | teal `brand-9`         |
| `primary-soft`         | pale blue                  | pale teal              |
| `highlight`            | amber                      | violet                 |
| `highlight-foreground` | dark text (amber is light) | white (violet is dark) |
| `warning-soft`         | pale amber                 | pale amber             |
| `background`           | cool white                 | warm white             |

`highlight-foreground` shows why `contrast` is generated rather than fixed: A's amber needs
dark text, B's violet needs white, and the contract only says "text on `highlight`".

### 4.3 Focus

| Token  | Step      | Utility                     | Use for    |
| ------ | --------- | --------------------------- | ---------- |
| `ring` | `brand-8` | `ring-ring`, `outline-ring` | Focus ring |

### 4.4 Status tones

Badges and dots for record states, built from the roles. They add no colour values.

| Tone       | For states like              | Background                 | Text                          | Dot          |
| ---------- | ---------------------------- | -------------------------- | ----------------------------- | ------------ |
| `neutral`  | Draft, inactive, archived    | transparent + `input` edge | `muted-foreground`            | currentColor |
| `info`     | Scheduled, new               | `info-soft`                | `info-soft-foreground`        | currentColor |
| `progress` | In progress, pending, unpaid | `warning-soft`             | `warning-soft-foreground`     | `warning`    |
| `active`   | Live, open, selected         | `primary-soft`             | `primary-soft-foreground`     | currentColor |
| `done`     | Complete, paid, approved     | `success-soft`             | `success-soft-foreground`     | currentColor |
| `danger`   | Cancelled, failed, rejected  | `destructive-soft`         | `destructive-soft-foreground` | currentColor |

Each project maps its own record states to these tones in one place (a `status → tone` table in
code). A's "invoice paid" and B's "order delivered" are both `done`.

### 4.5 Foreground pairing

Each background has one foreground for primary text and at most one for secondary text. Only
these pairs are covered by §11.

| Background                      | Primary text / icons        | Secondary text     | Never                                              |
| ------------------------------- | --------------------------- | ------------------ | -------------------------------------------------- |
| `background`, `card`, `popover` | `foreground`                | `muted-foreground` | `x-soft-foreground`, `x` as body text              |
| `muted`, `secondary`            | `foreground`                | `muted-foreground` | `x-text`                                           |
| `accent`                        | `accent-foreground`         | `muted-foreground` |                                                    |
| `sidebar`                       | `sidebar-foreground`        | `muted-foreground` |                                                    |
| `sidebar-accent`                | `sidebar-accent-foreground` | —                  |                                                    |
| `x`, `x-hover`                  | `x-foreground`              | —                  | `foreground`, `muted-foreground`, hard-coded white |
| `x-soft`, `x-soft-hover`        | `x-soft-foreground`         | —                  | `x`, `muted-foreground`                            |
| `scrim`                         | —                           | —                  | Any text                                           |

Coloured text on a neutral surface uses `x-text`, not `x`: step 9 is tuned for fills, step 11
for reading.

### 4.6 In CSS

```css
/* ── The package: contract.css. Identical in A and B. No .dark block. ── */
:root {
  --background: var(--neutral-1);
  --card: var(--surface-card);
  --popover: var(--card);
  --sidebar: var(--neutral-2);
  --muted: var(--neutral-3);
  --secondary: var(--muted);
  --accent: var(--neutral-4);
  --border: var(--neutral-6);
  --input: var(--neutral-8);
  --muted-foreground: var(--neutral-11);
  --foreground: var(--neutral-12);
  --scrim: var(--scrim-color);

  --primary: var(--brand-9);
  --primary-hover: var(--brand-10);
  --primary-foreground: var(--brand-contrast);
  --primary-soft: var(--brand-3);
  --primary-soft-hover: var(--brand-4);
  --primary-soft-foreground: var(--brand-11);
  --primary-border: var(--brand-6);
  --primary-text: var(--brand-11);
  --ring: var(--brand-8);
  /* … the same eight lines for highlight, success, warning, destructive (danger), info */
}

@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
  --color-primary-soft: var(--primary-soft);
  /* … one line per semantic and component token */
}
```

```css
/* ── Project A: theme.generated.css ── */
:root {
  --brand-1: oklch(0.99 0.005 260); /* … */
  --brand-9: oklch(0.55 0.22 263); /* blue */
  --brand-12: oklch(0.28 0.09 265);
  --brand-contrast: oklch(1 0 0);
  --surface-card: var(--neutral-1);
  --scrim-color: oklch(0.21 0.03 265 / 0.45); /* neutral-12 at 45% */
  --shadow-color: 0.07 0.08 0.11; /* neutral-12 as RGB channels */
}
.dark {
  --brand-9: oklch(0.7 0.16 255); /* … */
  --surface-card: var(--neutral-2);
  --scrim-color: oklch(0 0 0 / 0.6);
  --shadow-color: 0 0 0;
}

/* ── Project B: theme.generated.css ── */
:root {
  --brand-1: oklch(0.99 0.006 180); /* … */
  --brand-9: oklch(0.6 0.11 182); /* teal */
  --brand-12: oklch(0.29 0.05 185);
  --brand-contrast: oklch(1 0 0);
  --surface-card: var(--neutral-1);
  --scrim-color: oklch(0.22 0.01 60 / 0.45);
  --shadow-color: 0.1 0.09 0.08;
}
.dark {
  --brand-9: oklch(0.75 0.12 180); /* … */
  --surface-card: var(--neutral-2);
  --scrim-color: oklch(0 0 0 / 0.6);
  --shadow-color: 0 0 0;
}
```

The OKLCH values are illustrative; the generator produces the real ones.

## 5. Component tokens

Each points at a semantic token, so it follows the theme on its own. **Contract: same in A and B.**

| Token                        | Points at                 |
| ---------------------------- | ------------------------- |
| `sidebar-foreground`         | `foreground`              |
| `sidebar-primary`            | `primary`                 |
| `sidebar-primary-foreground` | `primary-foreground`      |
| `sidebar-accent`             | `primary-soft`            |
| `sidebar-accent-foreground`  | `primary-soft-foreground` |
| `sidebar-border`             | `border`                  |
| `sidebar-ring`               | `ring`                    |
| `chart-1`                    | `primary`                 |
| `chart-2`                    | `highlight`               |
| `chart-3`                    | `success`                 |
| `chart-4`                    | `info`                    |
| `chart-5`                    | `destructive`             |

Roles can share a seed (A's `highlight` and `warning` are both amber) or sit close in hue (A's
blue `primary` and sky `info`), so `ds check` warns when two chart tokens are closer than a
minimum distance (ΔE in OKLab below 0.1) in either theme. A project fixes a warning by
overriding that series with `charts` in its config; chart colours are the one place a project
may add hues outside its roles. More than five series: add `chart-6…` the same way.

## 6. Typography

Same in A and B by default. A project can override with the `fonts` and `typography` config
keys.

### 6.1 Families

| Token            | Config          | Default                                          |
| ---------------- | --------------- | ------------------------------------------------ |
| `--font-sans`    | `fonts.sans`    | `system-ui, sans-serif`                          |
| `--font-heading` | `fonts.heading` | → `--font-sans`                                  |
| `--font-mono`    | `fonts.mono`    | `ui-monospace, SFMono-Regular, Menlo, monospace` |

When choosing a family, check it covers every script the product ships (accents, diacritics,
non-Latin). Self-host it (`@fontsource/*`) and import only the weights in §6.2.

### 6.2 Weights

| Name     | Value | Utility         | Use for                           |
| -------- | ----- | --------------- | --------------------------------- |
| Regular  | 400   | `font-normal`   | Body text                         |
| Medium   | 500   | `font-medium`   | Labels, buttons, table headers    |
| Semibold | 600   | `font-semibold` | Headings, emphasis                |
| Bold     | 700   | `font-bold`     | Display, numbers that lead a card |

No other weight. Four static files cover the whole UI.

### 6.3 Type roles

Each role is one utility that sets size, line height, weight and letter spacing together.
Tailwind 4 reads all four from `@theme`:

```css
@theme {
  --text-title: 1.5rem;
  --text-title--line-height: calc(2 / 1.5); /* unitless: 2rem at 1.5rem */
  --text-title--font-weight: 600;
  --text-title--letter-spacing: -0.025em;
}
```

```tsx
<h1 className="text-title">…</h1> {/* one class: size, line height, weight, tracking */}
```

Sizes are in `rem`, so they follow the user's browser font-size setting. Line heights are
**unitless** ratios, written as `calc(<target rem> / <size rem>)` the way Tailwind's own scale
is. A ratio keeps its proportion when a project overrides a role's size, and children inherit
the ratio instead of the parent's computed length. The table shows the ratio and the length it
produces at the default size.

| Role       | Utility         | Use for                             | Default size     | Line height (ratio → length)      | Weight | Tracking  |
| ---------- | --------------- | ----------------------------------- | ---------------- | --------------------------------- | ------ | --------- |
| `display`  | `text-display`  | Hero numbers, error codes (404)     | 3.5rem (56px)    | `1` → 3.5rem                      | 700    | -0.025em  |
| `title-lg` | `text-title-lg` | Landing / auth headline             | 1.875rem (30px)  | `calc(2.25 / 1.875)` → 2.25rem    | 700    | -0.025em  |
| `title`    | `text-title`    | Page title (one per page)           | 1.5rem (24px)    | `calc(2 / 1.5)` → 2rem            | 600    | -0.025em  |
| `title-sm` | `text-title-sm` | Section title, stat value           | 1.25rem (20px)   | `calc(1.75 / 1.25)` → 1.75rem     | 600    | -0.0125em |
| `heading`  | `text-heading`  | Card / dialog / empty-state heading | 1.125rem (18px)  | `calc(1.5 / 1.125)` → 1.5rem      | 600    | 0         |
| `body-lg`  | `text-body-lg`  | Lead paragraph, large menu items    | 1rem (16px)      | `1.5` → 1.5rem                    | 400    | 0         |
| `body`     | `text-body`     | Default text                        | 0.875rem (14px)  | `calc(1.25 / 0.875)` → 1.25rem    | 400    | 0         |
| `body-sm`  | `text-body-sm`  | Secondary lines, table meta         | 0.8125rem (13px) | `calc(1.125 / 0.8125)` → 1.125rem | 400    | 0         |
| `caption`  | `text-caption`  | Labels, badges, helper text         | 0.75rem (12px)   | `calc(1 / 0.75)` → 1rem           | 500    | 0         |
| `micro`    | `text-micro`    | Dense metadata, overlines           | 0.6875rem (11px) | `calc(1 / 0.6875)` → 1rem         | 500    | 0.01em    |

Config: `typography.<role>` overrides any field of a role. Role names are contract.

Rules:

- The roles sit **beside** Tailwind's `text-xs` … `text-4xl`. Stock shadcn components use
  `text-sm` and `text-xs`; redefining those would restyle every primitive.
- One role per element. Heading roles (`display`, `title-lg`, `title`, `title-sm`, `heading`)
  carry their own weight: don't add `font-bold` to `text-title`; if the weight is wrong, the role
  is wrong.
- Body roles (`body-lg`, `body`, `body-sm`, `caption`, `micro`) may take one `font-*` from §6.2
  for emphasis (`text-body-sm font-semibold` for a label). They never take `leading-*`: line
  height follows the role.
- `body` is set on `<body>`, so plain text needs no class.
- Text below 0.75rem (`micro`) is metadata only, never a sentence.

How roles combine on a screen, map to HTML elements and handle overflow: see
[README_SPACING_TYPOGRAPHY.md](README_SPACING_TYPOGRAPHY.md) §7–§12.

### 6.4 Numbers

Values that change in place (scores, counters, prices, steppers) use tabular figures so their
width stays fixed. The system sets `font-variant-numeric: tabular-nums` on `th`, `td` and the
`.tabular` class; add `tabular` to any changing number outside a table.

## 7. Spacing and layout

Same in A and B by default.

### 7.1 Base unit

Tailwind 4 derives every spacing utility (`p-4`, `gap-2`, `size-11`) from `--spacing` × n.

| Token       | Config         | Default         |
| ----------- | -------------- | --------------- |
| `--spacing` | `spacing.base` | `0.25rem` (4px) |

Changing the base rescales the whole UI, stock components included. Do it for density (a
compact admin tool, a touch-first app), not to fix one screen.

### 7.2 Spacing steps

Use only these multipliers. Anything else needs a reason in review.

| Step | Size (default base) | Use for                                                  |
| ---- | ------------------- | -------------------------------------------------------- |
| 0.5  | 0.125rem (2px)      | Hairline offsets                                         |
| 1    | 0.25rem (4px)       | Icon ↔ label, tight inline gap                           |
| 1.5  | 0.375rem (6px)      | Badge padding, chip gap                                  |
| 2    | 0.5rem (8px)        | Gap inside a control, list item gap                      |
| 3    | 0.75rem (12px)      | Toolbar gap, inline field gap (filter bars), row padding |
| 4    | 1rem (16px)         | Card padding, mobile page gutter                         |
| 5    | 1.25rem (20px)      | Gap between groups on mobile                             |
| 6    | 1.5rem (24px)       | Desktop gutter, section gap                              |
| 8    | 2rem (32px)         | Large section gap, desktop page top                      |
| 12   | 3rem (48px)         | Page bottom                                              |
| 16   | 4rem (64px)         | Hero spacing, desktop page bottom                        |

Rhythm: inside a component use 1–3; between components 3–6; between page sections 6–16.
Stacked form fields use 6, not 3, so each field reads as one group (label ↔ control is 2).

Which step goes where: see
[README_SPACING_TYPOGRAPHY.md §1.3](README_SPACING_TYPOGRAPHY.md#13-the-relationship-ladder-contract).
Compact density for a region (`data-density="compact"`, `--spacing: 0.2rem`) is in its §5.

### 7.3 Layout tokens

Named values for the app shell. In `@theme`, `--spacing-<name>` creates `p-<name>`, `h-<name>`,
`size-<name>`…; `--container-<name>` creates `max-w-<name>`.

| Token                    | Utility                     | Use for                   | Config                 | Default                       |
| ------------------------ | --------------------------- | ------------------------- | ---------------------- | ----------------------------- |
| `--spacing-gutter`       | `px-gutter`                 | Page side padding, mobile | `layout.gutter`        | `1rem`                        |
| `--spacing-gutter-lg`    | `lg:px-gutter-lg`           | Page side padding, ≥ `lg` | `layout.gutterLg`      | `1.5rem`                      |
| `--spacing-header`       | `h-header`                  | Top bar height            | `layout.header`        | `4rem`                        |
| `--spacing-touch`        | `size-touch`, `min-h-touch` | Minimum tap target        | `layout.touch`         | `2.75rem` (44px)              |
| `--spacing-safe-b`       | `pb-safe-b`                 | iOS home-indicator inset  | —                      | `env(safe-area-inset-bottom)` |
| `--container-content`    | `max-w-content`             | App content width         | `layout.content`       | `70rem`                       |
| `--container-reading`    | `max-w-reading`             | Long-form text            | `layout.reading`       | `42rem`                       |
| `--sidebar-width`        | (shadcn)                    | Sidebar, desktop          | `layout.sidebar`       | `16rem`                       |
| `--sidebar-width-mobile` | (shadcn)                    | Sidebar drawer, mobile    | `layout.sidebarMobile` | `18rem`                       |
| `--sidebar-width-icon`   | (shadcn)                    | Collapsed sidebar         | `layout.sidebarIcon`   | `3rem`                        |

The tap target stays at least 2.75rem (44px) square whatever the base unit. That is the
system's bar: WCAG 2.2 requires 24×24 at AA (2.5.8) and asks 44×44 at AAA (2.5.5). shadcn's
sidebar widths are constants in its component; set them through the `style` prop of
`SidebarProvider`, not by editing the file.

Control heights have no token: they come from shadcn's `size` variants, recorded in
[README_SPACING_TYPOGRAPHY.md §2.1](README_SPACING_TYPOGRAPHY.md#21-heights-contract-names-default-values).
Add `--spacing-control-sm/md/lg` only if a project needs heights other than shadcn's.

## 8. Radius

Same in A and B by default.

| Token            | Utility         | Use for                     | Config         | Default                 |
| ---------------- | --------------- | --------------------------- | -------------- | ----------------------- |
| `--radius`       | `rounded-lg`    | Base: buttons, inputs       | `radius.base`  | `0.5rem`                |
| `--radius-sm`    | `rounded-sm`    | Small controls              | —              | `--radius` × 0.6        |
| `--radius-md`    | `rounded-md`    | Compact controls            | —              | `--radius` × 0.8        |
| `--radius-xl`    | `rounded-xl`    | Large surfaces              | —              | `--radius` × 1.4        |
| `--radius-2xl`   | `rounded-2xl`   |                             | —              | `--radius` × 1.8        |
| `--radius-3xl`   | `rounded-3xl`   |                             | —              | `--radius` × 2.2        |
| `--radius-4xl`   | `rounded-4xl`   |                             | —              | `--radius` × 2.6        |
| `--radius-chip`  | `rounded-chip`  | Pills, filter chips         | `radius.chip`  | `calc(infinity * 1rem)` |
| `--radius-tile`  | `rounded-tile`  | Small tiles, square avatars | `radius.tile`  | `--radius`              |
| `--radius-card`  | `rounded-card`  | Cards                       | `radius.card`  | `--radius` × 1.5        |
| `--radius-sheet` | `rounded-sheet` | Bottom sheets, drawers      | `radius.sheet` | `--radius` × 2          |

The shadcn steps (`sm` … `4xl`) derive from `--radius`, so one config value reshapes every
primitive. For nested corners, the inner radius is the outer radius minus the padding between
them.

## 9. Elevation

How far a surface floats above the page. Light mode shows it with a shadow; dark mode with a
shadow **and** a lighter surface (`card` is `neutral-2` over a `neutral-1` page), because
shadows barely show on dark backgrounds. Popovers share the card colour and separate by their
shadow and `border`. Same in A and B by default.

### 9.1 Levels

The levels reuse Tailwind's shadow names because stock shadcn components already use them.
Redefining their values in `@theme` restyles those shadows without touching component files.

| Level | Utility                  | Use for                              | shadcn components that use it                           |
| ----- | ------------------------ | ------------------------------------ | ------------------------------------------------------- |
| 0     | `shadow-none`            | Flat: cards on the page, table rows  | tabs (inactive)                                         |
| 1     | `shadow-xs`, `shadow-sm` | Raised in place: control, active tab | inputs and outline buttons (some styles), tabs (active) |
| 2     | `shadow-md`              | Overlay attached to a trigger        | popover, select, dropdown menu                          |
| 3     | `shadow-lg`              | Overlay over the page                | sheet, dropdown sub-menu                                |

Default values: Tailwind's shadow geometry converted to `rem`, coloured by the shadow tokens below.

```css
@theme {
  --shadow-xs: 0 0.0625rem 0.125rem 0 rgb(var(--shadow-color) / calc(var(--shadow-strength) / 2));
  --shadow-sm:
    0 0.0625rem 0.1875rem 0 rgb(var(--shadow-color) / var(--shadow-strength)),
    0 0.0625rem 0.125rem -0.0625rem rgb(var(--shadow-color) / var(--shadow-strength));
  --shadow-md:
    0 0.25rem 0.375rem -0.0625rem rgb(var(--shadow-color) / var(--shadow-strength)),
    0 0.125rem 0.25rem -0.125rem rgb(var(--shadow-color) / var(--shadow-strength));
  --shadow-lg:
    0 0.625rem 0.9375rem -0.1875rem rgb(var(--shadow-color) / var(--shadow-strength)),
    0 0.25rem 0.375rem -0.25rem rgb(var(--shadow-color) / var(--shadow-strength));
}
```

Redefine **every** `shadow-*` the installed shadcn components use, or the ones you miss keep
Tailwind's pure-black default. Styles differ (some use `shadow-xs` on inputs and buttons, some
`shadow-2xs`), so check after adding components: `grep -rhoE 'shadow-[a-z0-9]+' components/ui | sort -u`.

Cards are flat by default (level 0 with a `border` edge). Elevation is for things that float.

### 9.2 Shadow colour

| Token               | Config            | Default light                          | Default dark            |
| ------------------- | ----------------- | -------------------------------------- | ----------------------- |
| `--shadow-color`    | `shadow.color`    | `neutral` (neutral-12 as RGB channels) | `0 0 0` (black, always) |
| `--shadow-strength` | `shadow.strength` | `0.1`                                  | `0.4`                   |

Both values are generated per theme. In light mode the default tints the shadow with
`neutral-12`, which looks softer on tinted greys (A's shadows lean slate, B's stone);
`shadow.color: 'black'` turns that off. In dark mode the shadow is always black: `neutral-12` is
near-white there and would make a glow, not a shadow.

### 9.3 Focus ring

Drawn like a shadow but not part of elevation. Stock shadcn uses `focus-visible:ring-3
ring-ring/50 focus-visible:border-ring`: a 3px halo of `ring` at 50%, plus the control's border
turning `ring` at full opacity. The full-opacity border is the indicator that must meet 3:1,
which is why §11 checks `ring` at full opacity; the halo is extra emphasis. Custom components
follow the same pattern: never rely on a translucent ring alone. Ring widths are the `px`
exception (§2.2 rule 10).

## 10. Dark mode

- **Dark mode swaps the scales, not the mapping.** `.dark` redeclares every `--<scale>-<step>`,
  `--<scale>-contrast`, `--surface-card`, `--scrim-color` and the shadow tokens. `--primary: var(--brand-9)`
  never moves.
- A dark scale is generated for a dark background: step 1 is near-black, step 9 lighter, step
  12 near-white. That is why one mapping reads correctly in both themes, in A and in B.
- Adding a semantic token never touches `.dark`.
- The theme switch puts a `dark` class on `<html>` (light, dark or system). Set it before first
  paint (`next-themes` injects a script for this) so the page doesn't flash.
- `@custom-variant dark (&:is(.dark *))` makes Tailwind's `dark:` follow that class.
- Set `color-scheme: light` in `:root` and `dark` in `.dark` so native controls (date pickers,
  scrollbars) follow.
- A `dark:` colour utility at a call site is a smell. If a colour needs a different dark value,
  the scale is wrong, not the call site.

## 11. Contrast contract

Every project passes every pair below, in light and dark, after generating its scales. The
pairs are the same for A and B; the measured ratios differ, and each project records its own.

Minimums follow WCAG 2.2: 4.5:1 for text (1.4.3, AA), 7:1 for body text (1.4.6, AAA), 3:1 for
non-text UI such as control edges, focus rings and icons (1.4.11).

### 11.1 Neutral

| Pair                               | Minimum |
| ---------------------------------- | ------- |
| `foreground` on `background`       | 7:1     |
| `foreground` on `card`             | 7:1     |
| `foreground` on `muted`            | 4.5:1   |
| `muted-foreground` on `background` | 4.5:1   |
| `muted-foreground` on `card`       | 4.5:1   |
| `muted-foreground` on `muted`      | 4.5:1   |
| `accent-foreground` on `accent`    | 4.5:1   |
| `sidebar-foreground` on `sidebar`  | 4.5:1   |
| `input` on `background`            | 3:1     |
| `ring` on `background`             | 3:1     |

### 11.2 Colour roles

For each of `primary`, `highlight`, `success`, `warning`, `destructive`, `info`:

| Pair                            | Minimum |
| ------------------------------- | ------- |
| `x-foreground` on `x`           | 4.5:1   |
| `x-foreground` on `x-hover`     | 4.5:1   |
| `x-soft-foreground` on `x-soft` | 4.5:1   |
| `x-text` on `background`        | 4.5:1   |
| `x-text` on `card`              | 4.5:1   |
| `x` on `background`             | 3:1     |

`border` (step 6) and step 7 are decorative and exempt; a control's edge uses `input` (step 8).

### 11.3 Light hues

Yellow, amber, lime and cyan are light at full saturation, so their step 9 often fails `x` on
`background` (3:1) in light mode. In the example, A's amber `highlight` and `warning` hit this;
B's violet `highlight` doesn't. The fill may keep the brand colour, but a mark that must be
_seen_ (a status dot, an icon) then gets an `x-border` outline or uses `x-text`. Each project
notes the exception next to its measured ratio.

## 12. Using tokens

| Do                                             | Don't                                   | Why                                    |
| ---------------------------------------------- | --------------------------------------- | -------------------------------------- |
| `text-body-sm text-muted-foreground`           | `text-[13px] text-gray-500`             | Raw size and colour skip the system    |
| `bg-primary text-primary-foreground`           | `bg-blue-600 text-white`                | Breaks in B, where primary is teal     |
| `bg-primary`                                   | `bg-[var(--brand-9)]`                   | Scale steps are not for call sites     |
| `bg-warning-soft text-warning-soft-foreground` | `bg-highlight-soft` for a status        | In B, `highlight` is violet            |
| `hover:bg-accent`                              | `hover:bg-highlight-soft` on menu items | `accent` is the neutral hover          |
| `text-title`                                   | `text-2xl font-semibold tracking-tight` | One role, one class                    |
| `bg-success-soft`                              | `bg-green-50 dark:bg-green-950`         | Dark values belong in the scale        |
| `px-gutter lg:px-gutter-lg`                    | `px-[18px]`                             | Layout values are named                |
| `w-80`, or `w-[20rem]` when no step fits       | `w-[320px]`                             | `px` ignores the user's font size      |
| `text-body-sm`, or `text-[0.8125rem]` at worst | `text-[13px]`                           | Sizes are `rem` (§2.2 rule 10)         |
| `shadow-md` on a floating panel                | `shadow-[0_8px_30px_rgba(0,0,0,.12)]`   | Elevation has four levels              |
| `bg-scrim`                                     | `bg-black/50`                           | The scrim differs per theme            |
| Restyle a shadcn component at its call site    | Edit `components/ui/*.tsx`              | Those files stay as the CLI wrote them |
| `flex flex-col gap-6` on the form              | `mb-6` on each field                    | The parent owns the space              |
| `text-title sm:text-title-lg`                  | `text-[1.5rem] sm:text-[1.875rem]`      | Swap the role, don't write a size      |
| `max-w-content px-gutter lg:px-gutter-lg`      | `max-w-280 px-4 lg:px-6`                | Page shell values are named            |

The test for any colour class: _would it still be right in Project B?_ If it names a hue, it
wouldn't.

Enforce what you can mechanically: a lint rule on `className` strings can reject palette
colours (`-blue-600`), arbitrary values (`text-[`, `p-[`, `shadow-[`) outside an allow-list, and
any arbitrary `px` length (`-[…px]`). Stylelint's `unit-disallowed-list: ["px"]` does the same
for CSS files, with `border-width` and `outline-width` exempted.

## 13. Adding or changing a token

1. **Document first.** Add or change the row here. A rename or a changed mapping is a breaking
   change for every project (see
   [README_THEME_DISTRIBUTION.md §8](README_THEME_DISTRIBUTION.md#8-versioning-the-contract)).
2. **A new colour value?** Don't add a hex. Change a seed, regenerate both scales, re-check §11.
   This is a project-only change: A's new seed doesn't affect B.
3. **A new semantic token?** Map it to a step in the contract block and register it in
   `@theme inline` as `--color-<name>: var(--<name>)`. Nothing goes in `.dark`. Every project
   gets it on upgrade.
4. **A new colour role?** Add a scale and seed (§3.1), the eight role tokens (§4.2), its pairs in
   §11.2 and its row in §4.5. Every project must then add a seed.
5. **A component token?** Point it at a semantic token and register it the same way.
6. **A type role?** Add `--text-<role>` and its `--line-height` (unitless), `--font-weight` and
   `--letter-spacing` companions to `@theme`.
7. **A layout value?** Add `--spacing-<name>` or `--container-<name>` to `@theme`.
8. **Check** both themes in the browser and run the contrast check, in every project you own.

## 14. Project checklist

What a new project (A, B, or C) sets before its first screen:

- [ ] Seven seeds (`seeds.*`), generated into light and dark scales.
- [ ] Contrast check passing for every pair in §11, with the ratios and any §11.3 exception
      recorded.
- [ ] A `status → tone` table (§4.4) for the product's own record states.
- [ ] If the product ships Vietnamese (or another script with stacked marks): the style guide
      shows the test string of README_SPACING_TYPOGRAPHY.md §12 in every role.
- [ ] Only if the defaults don't fit: `surface.card`, `scrim`, `neutralTint`, fonts, type role
      overrides, `spacing.base`, layout tokens, `radius.base`, shadow colour and strength.

## 15. League theme

This app's own values: what §14 asks each project to record. League uses **literal scales**
written into its CSS, not the package and `ds` CLI of
[README_THEME_DISTRIBUTION.md](README_THEME_DISTRIBUTION.md). The files:

| File                            | Holds                                                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/styles/scales.css`     | The seven scales, light (`:root`) and dark (`.dark`), plus `--surface-card` and `--scrim-color`. The only colour values in the app |
| `src/app/styles/contract.css`   | §4 and §5: semantic, role and component tokens, `@theme inline`; the deprecated aliases                                            |
| `src/app/styles/typography.css` | §6.3 type roles in `@theme`                                                                                                        |
| `src/app/styles/layout.css`     | §8 radius, §7.3 layout tokens, compact density (`[data-density='compact']`)                                                        |
| `src/app/styles/index.css`      | Imports, fonts, animations, base layer                                                                                             |

The §7.3 layout tokens are defined with their default values, and the page shell already uses
the same numbers (`app.layout.tsx`: `max-w-280 px-4 lg:px-6` is `max-w-content px-gutter
lg:px-gutter-lg`). Adopting §7 and [README_SPACING_TYPOGRAPHY.md](README_SPACING_TYPOGRAPHY.md)
goes in this order: move that `<main>` onto the tokens, then replace hand-picked gaps screen by
screen. Elevation (§9) is not adopted yet: Tailwind's shadows stand. The installed shadcn
components use `shadow-sm`, `shadow-md` and `shadow-lg`.

### 15.1 Seeds

| Scale       | Seed      | Source                                                         |
| ----------- | --------- | -------------------------------------------------------------- |
| `neutral`   | `#5a6272` | The muted text of the Sessions Redesign                        |
| `brand`     | `#2563eb` | Primary blue                                                   |
| `highlight` | `#fec514` | Brand yellow                                                   |
| `success`   | `#16a34a` | Green                                                          |
| `warning`   | `#fec514` | Same yellow as `highlight`, so progress badges keep their look |
| `danger`    | `#bd271e` | Red                                                            |
| `info`      | `#0369a1` | Sky; no screen uses `info` yet                                 |

### 15.2 Scale values

**Bold** values are pinned: the palette's hexes before the scales existed (master @12d11f4),
placed on the step that does their job. The other steps were filled once in OKLCH from the seed:
between two pinned steps, lightness, chroma and hue are interpolated; elsewhere they follow
fixed lightness targets, and step 8 is darkened (light) or lightened (dark) until it meets 3:1 on
the page. To change a colour, change these values in `scales.css` and here together, then check
§11 in the style guide (`make ui`).

| Scale       | Theme | 1             | 2             | 3             | 4         | 5         | 6             | 7         | 8             | 9             | 10            | 11            | 12            | contrast      |
| ----------- | ----- | ------------- | ------------- | ------------- | --------- | --------- | ------------- | --------- | ------------- | ------------- | ------------- | ------------- | ------------- | ------------- |
| `neutral`   | light | **`#ffffff`** | **`#fafbfd`** | **`#f5f7fa`** | `#eff2f7` | `#e9edf5` | **`#e3e8f2`** | `#d7dde9` | **`#cbd3e1`** | `#788091`     | `#848c9d`     | **`#5a6272`** | **`#1a1c21`** | `#101623`     |
| `neutral`   | dark  | **`#101318`** | **`#171b22`** | **`#1f242d`** | `#232832` | `#262c36` | **`#2a303b`** | `#313844` | **`#39404d`** | `#7e8697`     | `#8a92a3`     | **`#9aa3b2`** | **`#e8ebf0`** | `#101623`     |
| `brand`     | light | `#fdfdfe`     | `#f8fafe`     | **`#eff6ff`** | `#e1ecff` | `#d5e4fe` | `#c6dafe`     | `#adc9fe` | `#5f91f7`     | **`#2563eb`** | **`#1d4ed8`** | `#2659c9`     | `#07215a`     | **`#ffffff`** |
| `brand`     | dark  | `#0d0f13`     | `#12161e`     | **`#15233f`** | `#192743` | `#192c52` | `#1d3465`     | `#203f82` | `#2e5cbe`     | **`#60a5fa`** | **`#93c5fd`** | `#a6c4ff`     | `#e2ecfe`     | **`#0b1530`** |
| `highlight` | light | `#fffdfa`     | `#fefaf0`     | **`#fff6d6`** | `#f8eaca` | `#f4e1b7` | `#eed7a3`     | `#e3c580` | `#b78f1f`     | **`#fec514`** | `#ffd674`     | **`#5c4500`** | `#322401`     | **`#5c4500`** |
| `highlight` | dark  | `#110f0c`     | `#19160f`     | **`#3a3010`** | `#3f3318` | `#463610` | `#4d3902`     | `#564001` | `#7a5d02`     | **`#fec514`** | `#ffd674`     | **`#fedf7a`** | `#ffe9b8`     | **`#5c4500`** |
| `success`   | light | `#fafffb`     | `#f4fdf5`     | **`#f0fdf4`** | `#d8f4dc` | `#c9eecf` | `#b9e7c0`     | `#9edaa8` | `#51a664`     | **`#16a34a`** | `#2db056`     | `#007832`     | `#013010`     | `#001d07`     |
| `success`   | dark  | `#0d100e`     | `#121813`     | **`#0f2a1a`** | `#172d1b` | `#16361d` | `#174121`     | `#155126` | `#117032`     | **`#4ade80`** | `#6fe98c`     | `#7bde90`     | `#c4fccd`     | `#001d07`     |
| `warning`   | light | `#fffdfa`     | `#fefaf0`     | **`#fff6d6`** | `#f8eaca` | `#f4e1b7` | `#eed7a3`     | `#e3c580` | `#b78f1f`     | **`#fec514`** | `#ffd674`     | **`#5c4500`** | `#322401`     | **`#5c4500`** |
| `warning`   | dark  | `#110f0c`     | `#19160f`     | **`#3a3010`** | `#3f3318` | `#463610` | `#4d3902`     | `#564001` | `#7a5d02`     | **`#fec514`** | `#ffd674`     | **`#fedf7a`** | `#ffe9b8`     | **`#5c4500`** |
| `danger`    | light | `#fefdfd`     | `#fff8f7`     | **`#fbedec`** | `#fee5e0` | `#ffd9d3` | `#ffcbc2`     | `#ffb3a7` | `#e27365`     | **`#bd271e`** | `#ab0c09`     | `#ab3228`     | `#4a0c07`     | `#ffffff`     |
| `danger`    | dark  | `#130e0e`     | `#1c1412`     | **`#3a1c1a`** | `#3e201b` | `#49201b` | `#58241e`     | `#712921` | `#a73f34`     | **`#f2796f`** | `#fe8878`     | `#ffab9e`     | `#ffe4e0`     | `#2c0805`     |
| `info`      | light | `#fdfdfe`     | `#f6fbff`     | `#eaf5ff`     | `#daeeff` | `#cde7fc` | `#bddef8`     | `#a4cff1` | `#619ac6`     | **`#0369a1`** | `#025a8b`     | `#236998`     | `#052941`     | `#ffffff`     |
| `info`      | dark  | `#0e1011`     | `#12171a`     | `#151f28`     | `#182733` | `#1b3041` | `#1e3a4e`     | `#214764` | `#2c668f`     | `#54a6e2`     | `#61b3ef`     | `#8bccfe`     | `#dbeefe`     | `#00182a`     |

**Contrast colour rule:** white when it reaches 4.5:1 on step 9, else a dark step of the same hue.
Pinned exceptions: `brand` dark uses `#0b1530`, `highlight`/`warning` use `#5c4500` in both
themes.

### 15.3 Forced shifts

The contract moved these from their pre-scale colours. Everything else looks as before.

| What                                           | Before (light / dark)                     | Now (light / dark)                       | Why                                            |
| ---------------------------------------------- | ----------------------------------------- | ---------------------------------------- | ---------------------------------------------- |
| `ring` (focus)                                 | `primary`                                 | `brand-8` `#5f91f7` / `#2e5cbe`          | §4.3: step 8 is the focus step                 |
| `sidebar-ring` (sidebar focus)                 | `primary`                                 | `ring` = `brand-8` `#5f91f7` / `#2e5cbe` | §5: points at `ring`                           |
| `accent` (menu / select hover)                 | `muted` `#f5f7fa` / `#1f242d`             | `neutral-4` `#eff2f7` / `#232832`        | §4.1: hover is one step above muted            |
| `sidebar-accent-foreground`                    | `primary`                                 | `brand-11` `#2659c9` / `#a6c4ff`         | §5: text on soft is step 11                    |
| Dark `sidebar`                                 | `#13171d`                                 | `neutral-2` `#171b22` (same as card)     | Card and sidebar share step 2 in dark          |
| Status badge text (`done`, `active`, `danger`) | step 9 (`text-success` …)                 | step 11 (`x-soft-foreground`)            | §4.4                                           |
| `chart-3` … `chart-5`                          | destructive, foreground, muted-foreground | success, info, destructive               | §5; no chart on any screen yet                 |
| TossCoin face border, dark                     | `#fedf7a` / 20%                           | `#5c4500` / 20%                          | `highlight-foreground` now means text on solid |
| Type sizes moved to roles                      | 17 / 15 / 22px                            | 18 / 16 / 20px; line height per role     | §6.3; see plan-4 of the design-system plan     |

The desktop login aside moved from `bg-accent` to `bg-muted` so it keeps its look.

### 15.4 Deviations from the standard

| Deviation             | Detail                                                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Literal scrim         | `--scrim-color` is `rgb(16 19 24 / 0.45)` light (the old dark page colour, not `neutral-12`) and `rgb(0 0 0 / 0.6)` dark                                                                                                        |
| Body line height      | `body` takes the `body` role's size (0.875rem) but keeps `line-height: 1.5`, not 1.25rem                                                                                                                                        |
| Sonner variable names | `ui/sonner.tsx` sets `--success-text`, `--warning-border`, … on the toaster for `richColors`. Inside a toast they shadow the role tokens of the same name. Never write `'--success-text': 'var(--success-text)'`: it is a cycle |
| Glyphs in a shape     | AppMark, the TossCoin face (`text-[2.75rem]`), avatar initials and the LAG tile (`text-[0.8125rem]`), and the final score (`text-[1.625rem]`) keep arbitrary `rem` sizes                                                        |

### 15.5 Contrast exceptions (§11)

Every §11 pair passes in both themes except:

| Pair                                   | Theme       | Ratio      | Note                                                                      |
| -------------------------------------- | ----------- | ---------- | ------------------------------------------------------------------------- |
| `input` on `background`                | light, dark | 1.51, 1.79 | The pinned input edge predates the contract; raising it is its own change |
| `highlight`, `warning` on `background` | light       | 1.59       | §11.3 light hue: yellow marks carry an `x-border` edge or use `x-text`    |

The style guide (`make ui`) measures every role pair live.

### 15.6 Status tones

`src/shared/utils/status-colors.ts` holds the tone styles; each badge maps its record states:

| Record   | `neutral` | `progress` | `active` | `done`    | `danger` |
| -------- | --------- | ---------- | -------- | --------- | -------- |
| Division | Draft     | Open       | In play  | Completed | —        |

Session states map in `SessionStatusBadge.tsx`. `info` has no record state yet.

## 16. Theme in React and the style guide

`src/shared/design-system/` is the theme runtime. Nothing else imports `next-themes` (lint
enforces it; stock `ui/sonner.tsx` is the one exception).

```tsx
// src/app/providers/app.provider.tsx
<DesignSystemProvider>{children}</DesignSystemProvider>

// Any component
const { mode, resolvedMode, setMode } = useDesignSystem();
// mode: 'system' | 'light' | 'dark'; resolvedMode: 'light' | 'dark' | undefined (before mount)

// A component that can't call hooks
export const ThemeLabel = withDesignSystem(({ designSystem }: { designSystem: DesignSystemValue }) => …);
```

`useDesignSystem()` throws outside the provider. The module also exports the name unions
`TypeRole`, `ColorRole` and `SemanticColor` (with `TYPE_ROLES`, `COLOR_ROLES`, `NEUTRAL_COLORS`)
for code that lists tokens. Build class names from a literal map, never `` `text-${role}` ``:
Tailwind only generates classes it finds written out.

**Style guide.** `make ui` (or `pnpm ui`) serves `src/styleguide/` on http://localhost:5175:
every scale step, the neutral tokens, each role in solid, soft and text form with its §11 ratios
measured live, the type roles, weights, radii and status tones, with the theme toggle. It is a
separate Vite config (`vite.ui.config.ts`, entry `ui.html`) and is not part of `pnpm build`.
Check it after any token change, in light and dark.

## 17. Not covered yet

Candidates for the next version of the standard:

- **Forced colours** (`@media (forced-colors: active)`, Windows High Contrast). The browser
  replaces every token with system colours, so the system must check that nothing relies on
  colour or shadow alone: focus rings, selected states and soft badges need a border or an
  outline that survives, and icons need `currentColor`.
- **Higher contrast on request** (`@media (prefers-contrast: more)`). A third scale set, or a
  contract variant that moves text to step 12 and borders to step 8, meeting AAA (7:1) where
  §11 asks for AA.
- **An `overline` type role** (uppercase, wider tracking), with a rule for scripts with stacked
  marks: Vietnamese capitals crowd into the line above (README_SPACING_TYPOGRAPHY.md §12).
- **Type roles in `cn`.** `cn` doesn't know the roles, so `text-heading` beside a stock title's
  `text-base font-medium leading-none` keeps all of them. Registering the `@theme` file with
  `cn`'s Vite plugin would let a role replace `text-base` and `leading-*` (the weight still
  needs care).
- Motion (durations, easings, `prefers-reduced-motion`), z-index layers, breakpoints beyond
  Tailwind's defaults, icon sizes and stroke, and data-visualisation palettes beyond five
  series.
