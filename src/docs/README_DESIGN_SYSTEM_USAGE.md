# Using the design system

How to pick a class in league-fe. This is the working guide; the full token reference (scales,
contract, contrast, the league theme) is [README_DESIGN_SYSTEM.md](README_DESIGN_SYSTEM.md), and
the section numbers below (§4.2, §6.3, …) point into it.

## Contents

1. [Three questions per element](#1-three-questions-per-element)
2. [Colour](#2-colour)
3. [Typography](#3-typography)
4. [Space, radius and layout](#4-space-radius-and-layout)
5. [Theme in React](#5-theme-in-react)
6. [When no token fits](#6-when-no-token-fits)
7. [Before you open a PR](#7-before-you-open-a-pr)

## 1. Three questions per element

Before writing a `className`, answer three questions. Each answer is one token.

| Question                           | Answer is a…                       | Example                              |
| ---------------------------------- | ---------------------------------- | ------------------------------------ |
| What does this colour **mean**?    | Neutral token or colour role       | `text-muted-foreground`              |
| What **kind of text** is it?       | Type role                          | `text-body-sm`                       |
| How far is it from its neighbours? | Spacing step or named layout token | `gap-3`, `px-gutter lg:px-gutter-lg` |

If the answer is a hex, a pixel size or a Tailwind hue (`blue-600`), the question isn't answered
yet. The tokens live in `src/app/styles/`:

| File             | Holds                                                    | Used at call sites? |
| ---------------- | -------------------------------------------------------- | ------------------- |
| `scales.css`     | The 1–12 colour scales, light and dark: the only values  | **Never**           |
| `contract.css`   | Semantic, role and component tokens (`primary`, `muted`) | Yes                 |
| `typography.css` | Type roles (`text-title`, `text-body-sm`, …)             | Yes                 |
| `layout.css`     | Radius, layout tokens (`gutter`, `touch`), density       | Yes                 |
| `index.css`      | Imports, fonts, animations, base layer                   | No (imported once)  |

## 2. Colour

### 2.1 Pick by meaning

| You are colouring…                         | Use                                                    |
| ------------------------------------------ | ------------------------------------------------------ |
| Page, card, sheet                          | `bg-background`, `bg-card`                             |
| Sunken area, chip, table header            | `bg-muted`                                             |
| Body text, headings                        | `text-foreground` (the default, usually no class)      |
| Secondary line, meta, label                | `text-muted-foreground`                                |
| Divider, card edge                         | `border-border`                                        |
| Form control edge                          | `border-input`                                         |
| Menu item hover                            | `hover:bg-accent` (neutral, not brand)                 |
| Main action, link, active nav              | `bg-primary text-primary-foreground`, `text-primary`   |
| Brand mark, featured item, the "hill" chip | `bg-highlight-soft text-highlight-soft-foreground`     |
| A record's state (badge, dot)              | A status tone (§2.3), never a role by hand             |
| Pending, needs attention                   | `bg-warning-soft text-warning-soft-foreground`         |
| Saved, won, paid                           | `bg-success-soft text-success-soft-foreground`         |
| Error, delete, cancelled                   | `bg-destructive-soft text-destructive-soft-foreground` |
| Tip, neutral notice                        | `bg-info-soft text-info-soft-foreground`               |
| Coloured words on a card                   | `text-<role>-text` (`text-highlight-text`)             |

**Highlight is the brand, not a status.** League's yellow is `highlight`. "Open", "pending" and
"needs attention" are `warning`, even though both look amber in league today: in another
project `highlight` may be violet, and the meaning must survive that.

### 2.2 Pair foregrounds with their background

Each background has exactly one text token (§4.5):

| Background            | Text                                       | Not                             |
| --------------------- | ------------------------------------------ | ------------------------------- |
| `bg-x` (solid)        | `text-x-foreground`                        | `text-white`, `text-foreground` |
| `bg-x-soft`           | `text-x-soft-foreground`                   | `text-x`, `text-x-foreground`   |
| `bg-card`, `bg-muted` | `text-foreground`, `text-muted-foreground` | `text-x-soft-foreground`        |
| neutral, coloured     | `text-x-text`                              | `text-x` (step 9 is for fills)  |

The most common slip in this codebase was `bg-highlight-soft text-highlight-foreground`:
`highlight-foreground` is the text for the **solid** yellow. On the soft background it is
`text-highlight-soft-foreground`.

```tsx
// Banner on a soft background
<div className="rounded-card bg-highlight-soft p-3 text-sm text-highlight-soft-foreground">

// Coloured word inside a neutral form
<span className="font-medium text-highlight-text">{t('admin.sessions.form.replacesActive', { name })}</span>
```

### 2.3 Status badges

Record states never pick colours directly. Map the state to a tone once, in the badge, and
render `StatusDotBadge`:

```tsx
import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import type { StatusTone } from '@/shared/utils/status-colors';

const STATUS_TONE: Record<DivisionStatus, StatusTone> = {
  DRAFT: 'neutral',
  OPEN: 'progress',
  IN_PLAY: 'active',
  COMPLETED: 'done',
};

<StatusDotBadge tone={STATUS_TONE[status]}>{t(`divisions.status.${status}`)}</StatusDotBadge>;
```

The tones are `neutral`, `info`, `progress`, `active`, `done` and `danger` (§4.4). Their classes
live only in `src/shared/utils/status-colors.ts`. A new state in a new module needs a row in its
own `status → tone` table, not a new tone.

### 2.4 Legacy names

`chip`, `sunken`, `ok`, `warn`, `line` and `input-line` were removed from `contract.css` once
their last caller moved, so a class such as `border-line` now renders nothing. When porting
older code, use:

| Legacy              | Use instead                                            |
| ------------------- | ------------------------------------------------------ |
| `chip`, `sunken`    | `muted`                                                |
| `ok`, `ok-soft`     | `success`, `success-soft`                              |
| `warn`, `warn-soft` | `warning-soft-foreground`, `warning-soft` (for status) |
| `line`              | `border`                                               |
| `input-line`        | `input`                                                |

## 3. Typography

### 3.1 Pick a role

One role per element. A role sets size, line height, weight and tracking in one class (§6.3).

| Role            | In league-fe                                              |
| --------------- | --------------------------------------------------------- |
| `text-display`  | The 404 code on `StatusScreen`                            |
| `text-title-lg` | Sign-in headline                                          |
| `text-title`    | `PageTitle`, player name, team name, the night's score    |
| `text-title-sm` | Score-done heading, error title, stat value, player score |
| `text-heading`  | Card, sheet and section heading; `EmptyState` title       |
| `text-body-lg`  | Lead line, drawer description, account menu item          |
| `text-body`     | Default on `<body>`: plain text needs no class            |
| `text-body-sm`  | Secondary line, email under a name, rack meta             |
| `text-caption`  | Labels, helper text                                       |
| `text-micro`    | `HILL` / `BREAK` chips, countdown unit                    |

### 3.2 Replacing raw sizes

When you meet an old raw size, swap it for its role. These are the swaps made across the app:

| Before                                                        | After           |
| ------------------------------------------------------------- | --------------- |
| `text-[11px]`                                                 | `text-micro`    |
| `text-[13px]`                                                 | `text-body-sm`  |
| `text-[15px]`, `text-base`                                    | `text-body-lg`  |
| `text-[17px] font-semibold`, `text-lg font-semibold`          | `text-heading`  |
| `text-xl font-semibold`, `text-[22px] font-bold`              | `text-title-sm` |
| `text-2xl font-bold`, `text-2xl font-semibold tracking-tight` | `text-title`    |
| `text-3xl font-bold`                                          | `text-title-lg` |
| `text-[56px] leading-none font-bold`                          | `text-display`  |

### 3.3 Rules

- **Heading roles carry their weight.** `display`, `title-*` and `heading` never take
  `font-bold` or `leading-*`. If the weight looks wrong, the role is wrong.
- **Body roles may take one weight** for emphasis: `text-body-sm font-semibold` for a label,
  `text-body-lg font-medium` for a menu item. Never `leading-*`.
- **Tailwind's `text-xs` … `text-4xl` stay** for stock shadcn components. Don't use them for new
  app text, and don't redefine them.
- **Numbers that change in place** (scores, counters, steppers, timers) take `tabular`, so their
  width stays fixed while they tick.
- **`micro` is metadata only**, never a sentence.

```tsx
// ✅ one role
<h2 className="text-heading">{t('team.roster.title')}</h2>
<span className="tabular text-title-sm">{points}</span>

// ❌ size, weight and leading by hand
<h2 className="text-[17px] leading-tight font-semibold">{t('team.roster.title')}</h2>
```

## 4. Space, radius and layout

- **Spacing** uses the steps 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 12, 16 (§7.2). Inside a component
  1–3, between components 3–6, between page sections 6–16. The parent owns the gap:
  `flex flex-col gap-6` on a form, not `mb-6` on each field.
- **Page shell** uses named tokens: `max-w-content px-gutter lg:px-gutter-lg`, `h-header`,
  `min-h-touch` / `size-touch` for anything tappable (44px), `pb-safe-b` above the iOS home bar.
- **Radius** by surface: `rounded-card` for cards and banners, `rounded-sheet` for drawers,
  `rounded-chip` for pills, `rounded-lg` (the base) for buttons and inputs.
- **Sizes are `rem`**, never `px`, so the UI follows the user's font-size setting. Border, ring
  and outline widths are the one exception, and come from Tailwind utilities.

## 5. Theme in React

The theme runtime is `src/shared/design-system/`. Lint blocks `next-themes` everywhere else.

```tsx
import { useDesignSystem } from '@/shared/design-system';

const { mode, resolvedMode, setMode } = useDesignSystem();
// mode: 'system' | 'light' | 'dark'
// resolvedMode: 'light' | 'dark', or undefined before mount
```

- `DesignSystemProvider` is mounted once in `app.provider.tsx`. `useDesignSystem()` throws
  outside it.
- A component that can't call hooks takes the value through `withDesignSystem(Component)`.
- **Style by tokens, not by mode.** A token already has its dark value; reach for
  `resolvedMode` only for something CSS can't express (a third-party chart's config).
- **Build class names from a literal map**, never `` `text-${role}` ``. Tailwind only generates
  classes it finds written out in full:

```tsx
// ✅
const TONE_CLASS = { win: 'text-success-text', loss: 'text-destructive-text' } as const;

// ❌ Tailwind never sees text-success-text, so the class doesn't exist
<span className={`text-${result}-text`} />;
```

`TYPE_ROLES`, `COLOR_ROLES` and `NEUTRAL_COLORS` (with their `TypeRole`, `ColorRole` and
`SemanticColor` types) are for code that lists tokens, like the style guide.

## 6. When no token fits

Sometimes a design needs a size no role has. Then write an arbitrary value **in `rem`**, keep it
next to the nearest role's look, and leave it at that one call site:

| Call site                   | Value                                 | Why no role                        |
| --------------------------- | ------------------------------------- | ---------------------------------- |
| `ScoreDone` per-side points | `text-[1.625rem] font-bold`           | Between `title` and `title-lg`     |
| `TossCoin` face             | `text-[2.75rem] font-bold`            | A glyph on a coin, not text        |
| `ScorePrelag`, `UserAvatar` | `text-[0.8125rem]` + bold or semibold | `body-sm` size at a heading weight |

If the same arbitrary value shows up in a third place, it is a missing token: add it the way
README_DESIGN_SYSTEM.md §13 describes, instead of copying it.

Never arbitrary: colours (`bg-[#…]`, `bg-[var(--brand-9)]`), `px` lengths and shadows. Hex
colours in class strings fail lint.

## 7. Before you open a PR

- [ ] No hex, no Tailwind hue (`amber-500`), no scale step (`--brand-9`) in a `className`.
- [ ] Every soft background has its `-soft-foreground`; every solid one its `-foreground`.
- [ ] Record states go through a `status → tone` map and `StatusDotBadge`.
- [ ] Text uses a type role; no `text-[13px]`, no `font-bold` on a heading role.
- [ ] Changing numbers have `tabular`; tap targets are at least `size-touch`.
- [ ] Token changes checked in `make ui` (http://localhost:5175), light and dark.
- [ ] The screen checked against its artboard, at its width, in light and dark.
