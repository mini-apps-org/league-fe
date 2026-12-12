# Semantic colours: one contract, a theme per project

How the design system keeps colour **meaning** identical across projects while each project
chooses its own **look**. The token tables live in
[README_DESIGN_SYSTEM.md](README_DESIGN_SYSTEM.md) §3–§5; this document explains the model and
how to build a theme.

Running example, as in the other two documents: **Project A** (blue brand, amber accent, cool
greys) and **Project B** (teal brand, violet accent, warm greys) share the system and differ
only in colour.

## Contents

1. [The problem with hex-per-token themes](#1-the-problem-with-hex-per-token-themes)
2. [The idea: the step number carries the meaning](#2-the-idea-the-step-number-carries-the-meaning)
3. [From seed to screen](#3-from-seed-to-screen)
4. [Anatomy of a scale](#4-anatomy-of-a-scale)
5. [The dark scale](#5-the-dark-scale)
6. [The contrast colour](#6-the-contrast-colour)
7. [Neutral and its tint](#7-neutral-and-its-tint)
8. [Building a theme for a new project](#8-building-a-theme-for-a-new-project)
9. [Generators](#9-generators)
10. [Moving an existing palette onto the model](#10-moving-an-existing-palette-onto-the-model)
11. [Pitfalls](#11-pitfalls)
12. [Sources](#12-sources)

## 1. The problem with hex-per-token themes

The usual first theme sets a hex on each semantic name:

```css
:root {
  --primary: #2563eb;
  --primary-soft: #eff6ff;
  --destructive: #b91c1c;
}
.dark {
  --primary: #60a5fa;
  --primary-soft: #172554;
  --destructive: #f87171;
}
```

It works for one project, then breaks down:

| Symptom                             | What happens                                                                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Each role picks its shade by eye    | `primary` is a 600, `destructive` a 700, `success` a 600. "Solid" means something different per hue. |
| Each theme picks its shade by eye   | `primary-soft` dark is a 950, `success-soft` dark a 900.                                             |
| Text-on-colour decided case by case | White on blue, dark on yellow, nobody wrote down why.                                                |
| One token does two jobs             | The brand accent doubles as the warning colour, so a rebrand changes what "pending" looks like.      |
| No contrast rule                    | A new value can make secondary text unreadable and nothing fails.                                    |
| Project B starts from zero          | B copies A's CSS, edits ~100 hexes, and the two drift on the first change.                           |

## 2. The idea: the step number carries the meaning

Every hue gets a scale with the **same number of steps**, and each step has a **fixed job**: app
background, element background, border, solid fill, text. The semantic layer maps names to
steps, never to hexes:

```text
--primary     = step 9 of the brand scale
--destructive = step 9 of the danger scale
--success     = step 9 of the success scale
```

"Solid fill" is step 9 for every hue, in both themes, in A and in B. A project changes what the
steps _look like_, never what they _mean_.

This is how Radix Colors (12 steps, each designed for specific uses) and Material 3 (tonal
palettes whose tones are assigned to colour roles) keep roles consistent across brands.

## 3. From seed to screen

```text
 PROJECT A                         PROJECT B
 seeds.brand = #2563eb (blue)      seeds.brand = #0f766e (teal)
        │                                 │
        ▼ generate                        ▼ generate
 --brand-1 … --brand-12            --brand-1 … --brand-12           per project,
 --brand-contrast                  --brand-contrast                 light + dark
 (blues)                           (teals)
        │                                 │
        └────────────────┬────────────────┘
                         ▼
          --primary      = var(--brand-9)                           the contract,
          --primary-soft = var(--brand-3)                           shipped once,
          --ring         = var(--brand-8)                           same in A and B
                         │
                         ▼
          @theme inline { --color-primary: var(--primary) }
                         │
                         ▼
          <Button className="bg-primary text-primary-foreground">   same component
                         │
               ┌─────────┴─────────┐
               ▼                   ▼
          blue button in A    teal button in B
```

| Layer     | A vs B    | Changes per theme         |
| --------- | --------- | ------------------------- |
| Seeds     | Different | No (one seed, two scales) |
| Scales    | Different | Yes                       |
| Semantic  | Same      | No                        |
| Component | Same      | No                        |

## 4. Anatomy of a scale

Twelve steps plus `contrast`. What each step is _for_ is contract and lives in one place:
[README_DESIGN_SYSTEM.md §3.2](README_DESIGN_SYSTEM.md#32-what-each-step-is-for-contract). This
table adds only what the generator aims for: a target lightness per step (a starting point,
tuned per hue).

| Step       | Light: target OKLCH L  | Dark: target OKLCH L   |
| ---------- | ---------------------- | ---------------------- |
| 1          | 0.99                   | 0.17                   |
| 2          | 0.98                   | 0.20                   |
| 3          | 0.955                  | 0.24                   |
| 4          | 0.93                   | 0.27                   |
| 5          | 0.90                   | 0.30                   |
| 6          | 0.86                   | 0.34                   |
| 7          | 0.78                   | 0.42                   |
| 8          | ≤ 0.64 (3:1 on step 1) | ≥ 0.52 (3:1 on step 1) |
| 9          | the seed's own L       | the seed, lightened    |
| 10         | step 9 − 0.04          | step 9 + 0.04          |
| 11         | 0.50                   | 0.80                   |
| 12         | 0.25                   | 0.94                   |
| `contrast` | white or step 12       | white or step 1        |

Chroma (colourfulness) is low at the ends and peaks at step 9, so backgrounds stay calm and the
solid stays vivid. Hue stays the seed's hue, with a small shift allowed for yellows (which turn
olive when darkened) and blues (which turn purple when lightened).

Step 9 _is_ the seed in light mode. That keeps the brand colour exact: A's button is exactly
`#2563eb`.

Because every scale aims at the same lightness per step, contrast relationships repeat: step 11
on step 3 of A's blue reads about as well as step 11 on step 3 of B's teal. That is what makes
§11 of the design-system document achievable for any seed.

## 5. The dark scale

Dark mode **swaps the scales, not the mapping**. `.dark` redeclares `--brand-1 … --brand-12`
with a set built for a dark background; `--primary: var(--brand-9)` doesn't move.

A dark scale is not the light scale reversed:

- Step 1 is near-black, but tinted with the hue (A's dark page leans cool, B's warm).
- Step 9 is the seed **lightened** so it still pops on near-black. A's `#2563eb` becomes a
  lighter blue; B's teal a lighter teal.
- Steps 3–5 are dark, low-chroma versions of the hue, so a selected row is a hint of colour,
  not a glow.

What this buys:

- The semantic block is written once, not twice.
- Adding a semantic token never requires remembering the `.dark` block.
- Dark values follow a rule instead of being picked by eye.

## 6. The contrast colour

`--<scale>-contrast` is the text colour on step 9 **and** step 10 (the hovered button). The
generator picks whichever of white and the scale's own darkest step (step 12 light / step 1
dark) has the higher _minimum_ contrast across steps 9 and 10, and fails if that minimum is
below 4.5:1. Checking step 10 matters in dark mode, where hover makes the fill lighter: white
can pass on step 9 and fail on step 10.

| Scale (light)          | Step 9    | `contrast` | Why                           |
| ---------------------- | --------- | ---------- | ----------------------------- |
| A `brand` (blue)       | `#2563eb` | white      | Dark blue: white wins         |
| A `highlight` (amber)  | `#f59e0b` | step 12    | Light amber: dark wins        |
| B `brand` (teal)       | `#0f766e` | white      | Deep teal: white wins (5.5:1) |
| B `highlight` (violet) | `#7c3aed` | white      | Dark violet: white wins       |

A worked failure: B first tried `#0d9488` as its brand seed. White on it measures 3.7:1 and
its darkest teal 3.9:1, so neither reaches 4.5:1 and the generator stops. Mid-lightness seeds
do this. B moved the seed one shade darker, to `#0f766e`, and white then measures 5.5:1. The
fix was the seed, not a hand-edited step (§8 step 5).

The contract only says "text on `highlight` uses `highlight-foreground`". A gets dark text, B
gets white, and no component changes.

## 7. Neutral and its tint

The neutral scale feeds every surface, border and text colour, so it shapes the feel of the
whole product more than the brand does.

- **Seed:** a grey. A uses slate (cool, slightly blue); B uses stone (warm, slightly brown).
- **Tint (`neutralTint`, 0–1):** pulls the greys toward the brand hue. `0` keeps the seed's
  own hue; `0.1`–`0.2` makes surfaces feel related to the brand without looking coloured.
- **Chroma stays very low** at every step (below ~0.02 OKLCH). Above that, "grey" text starts
  to read as coloured text.

## 8. Building a theme for a new project

The whole process for Project B (or C):

1. **Pick seven seeds.** Brand and highlight from the brand guide. Neutral: cool, warm or pure
   grey. Status seeds (success, warning, danger, info): start from conventional green, amber,
   red, blue; adjust only for harmony with the brand.
2. **Write them in `design-system.config.ts`.** See
   [README_THEME_DISTRIBUTION.md §2](README_THEME_DISTRIBUTION.md#2-the-config-file).
3. **Generate** the light and dark scales (`ds build`).
4. **Check contrast** (`ds check`): every pair in README_DESIGN_SYSTEM.md §11, both themes.
5. **Fix failures by moving the seed, not a step.** A failing `x-text` usually means the seed is
   too light; a failing `x-foreground` usually means a mid-lightness seed where neither white nor
   dark text reaches 4.5:1. Nudge the seed's lightness and regenerate.
6. **Look at it.** `ds swatch` renders a one-page view (every role in solid, soft and text form, both themes)
   catches harmony problems that ratios don't.
7. **Record** the seeds, the ratios and any light-hue exception (README_DESIGN_SYSTEM.md §11.3)
   in the project's own docs.

A project touches no CSS by hand at any step.

## 9. Generators

| Option                                           | How it works                                                                    | Use when                                                                                   |
| ------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **OKLCH script** (e.g. `culori`)                 | Fixed lightness per step (§4), the seed's hue, chroma curve peaking at step 9   | Default. Small, predictable, reproducible from the repo                                    |
| **Leonardo** (`@adobe/leonardo-contrast-colors`) | You give target contrast ratios against a background; it solves for the colours | Hues that keep failing the contract with fixed lightness targets; contrast by construction |
| **Radix custom palette tool** (web)              | Enter accent, grey and background colours; copy both scales as CSS              | Exploring seeds by hand, or a sanity check against the script's output                     |

OKLCH is the space to work in: equal steps in its L look equally different to the eye across
hues, which RGB and HSL don't. Tailwind 4's own palette is defined in OKLCH.

## 10. Moving an existing palette onto the model

For a project that already has a hex-per-token theme:

1. **List every colour** the CSS ships, in both themes, with the tokens that use it.
2. **Place each on a step** by its job: page → 1, card/sidebar → 2, chip/soft badge → 3, hover →
   4, border → 6, input edge → 8, button → 9, hover → 10, secondary text → 11, body text → 12.
3. **Pick seeds** from the step-9 colours (the current buttons, badges and status fills).
4. **Generate** and compare: colours shift slightly toward the scale's lightness targets. Accept
   the shift or nudge the seed.
5. **Merge near-duplicates.** Two greys one shade apart doing the same job become one step.
6. **Split overloaded tokens.** If the brand accent doubled as a status colour, move the status
   call sites to `warning` (or `success`, `info`) before changing the accent.
7. **Rename meaning changes.** If an old token meant "text on soft background", its call sites
   move to `x-soft-foreground`; `x-foreground` now means text on the solid.
8. **Keep old names as aliases** pointing at the new tokens until their last caller moves.

## 11. Pitfalls

| Pitfall                                      | Do instead                                                          |
| -------------------------------------------- | ------------------------------------------------------------------- |
| Editing one generated step by hand           | Change the seed and regenerate; hand edits vanish on the next build |
| A `dark:bg-…` utility to fix one dark colour | The dark scale is wrong; fix its seed or targets                    |
| Using `x` (step 9) for coloured body text    | Use `x-text` (step 11); step 9 is tuned for fills                   |
| Brand accent as a status colour              | Status uses `success`, `warning`, `destructive`, `info`             |
| Same seed for `primary` and `destructive`    | Users must tell "go" from "danger"; keep their hues far apart       |
| Saturated neutral                            | Keep neutral chroma under ~0.02, or greys read as tinted text       |
| Judging a theme from one screen              | Review the swatch view in both themes before shipping               |

## 12. Sources

- [Radix Colors: Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- [Radix Colors: Custom palettes](https://www.radix-ui.com/colors/docs/overview/custom-palettes)
- [Radix Colors issue #42: step 11/12 contrast on step 3](https://www.github.com/radix-ui/colors/issues/42)
- [Android: Material 3 theming codelab (tonal palettes → colour roles)](https://developer.android.com/codelabs/m3-design-theming)
- [`@adobe/leonardo-contrast-colors` on npm](https://npmjs.com/package/@adobe/leonardo-contrast-colors)
- [W3C DTCG: Design Tokens Format Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/)
