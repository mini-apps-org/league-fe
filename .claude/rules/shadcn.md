---
paths:
  - 'src/components/**'
  - 'src/**/components/**'
  - 'src/pages/**'
  - 'src/app/styles/**'
  - 'components.json'
---

# shadcn/ui Rules

These override the shared rules in `~/.claude/rules` where they conflict.

Style is `radix-nova` on Tailwind 4, with no `tailwind.config.ts`. Tokens live in `src/app/styles/`:
colour values in `scales.css`, semantic tokens in `contract.css` (`src/docs/README_DESIGN_SYSTEM.md`
§15).

## Ownership

- `src/components/ui/` is stock shadcn (radix-nova), exactly as the CLI generates it. Only the
  colours are ours, through the semantic tokens in `src/app/styles/contract.css`.
- No custom variants, sizes or class changes inside the primitives, with three exceptions. After
  `pnpm exec shadcn add <component> --overwrite` on one of these files, re-apply them:
  - The design's controls are 36px, so the default height is `h-9` instead of radix-nova's `h-8`
    in `input.tsx`, `select.tsx` (`data-[size=default]`) and `button.tsx` (`default` and `icon`).
  - `SelectContent` in `select.tsx` defaults to `position = 'popper'` and `align = 'start'`
    instead of `'item-aligned'` and `'center'`, so the list opens below the trigger rather than
    over it.
  - `Toaster` in `sonner.tsx` sets `position="top-center"`, and `richColors` with the
    `--success-*`, `--warning-*`, `--error-*` and `--info-*` variables pointed at the palette tokens and an
    icon colour per type in `toastOptions.classNames`.
- Check before adding: `pnpm dlx shadcn info`, `pnpm dlx shadcn docs <component>`.
- Add through the CLI (`pnpm exec shadcn add <component>`), never by pasting source.

## Composition

- Compose an existing primitive before hand-rolling one.
- Panels are `Drawer` from `components/ui/drawer.tsx` (vaul). Confirmations are drawers too, never
  `window.confirm`.
- Use the primitives' own variants and sizes. Don't override their height, padding, radius or font
  at the call site; `className` is for layout (width, flex, grid, spacing) and colour only.
- A status badge is `StatusDotBadge`, a stock `Badge` coloured from `STATUS_TONE_STYLE` in
  `src/shared/utils/status-colors.ts`.
- Merge classes with `cn`, so consumer overrides win. Do not concatenate class strings.
- Forms use react-hook-form with Zod (`zodResolver`) and the shadcn `field` primitives
  (`Field`, `FieldLabel`, `FieldDescription`, `FieldError`), with a `Controller` per field.

## Styling

- `[lint]` No hex colours in class strings. Use the semantic tokens (`bg-card`, `bg-muted`,
  `text-foreground`, `border-border`, `bg-primary`, `bg-warning-soft text-warning-soft-foreground`)
  from `src/docs/README_DESIGN_SYSTEM.md` §4. If no token fits, add one to
  `src/app/styles/contract.css` (a new colour value goes in `scales.css`, for both themes).
- Tailwind utilities over inline `style`. Safe-area padding works as an arbitrary value:
  `pb-[max(1rem,env(safe-area-inset-bottom))]`.
- Hover styles stay behind `@media (hover: hover)`, which Tailwind 4's `hover:` already does.
- Icons come through `src/components/icons`. No emoji in the UI.
