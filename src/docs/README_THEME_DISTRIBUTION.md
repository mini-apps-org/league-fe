# Sharing the design system across projects

How the design system lives in its own repository and how each project plugs in its colour
theme. The running example: **Project A** (blue) and **Project B** (teal) install the same
package and differ by **one config file**.

Companion documents: [README_DESIGN_SYSTEM.md](README_DESIGN_SYSTEM.md) (the token contract)
and [README_SEMANTIC_COLORS.md](README_SEMANTIC_COLORS.md) (the colour model).

## Contents

1. [The shape: one package, one config per project](#1-the-shape-one-package-one-config-per-project)
2. [The config file](#2-the-config-file)
3. [From config to CSS](#3-from-config-to-css)
4. [The package repository](#4-the-package-repository)
5. [Setting up a project](#5-setting-up-a-project)
6. [Publishing and installing](#6-publishing-and-installing)
7. [Day-to-day workflows](#7-day-to-day-workflows)
8. [Versioning the contract](#8-versioning-the-contract)
9. [Alternatives](#9-alternatives)
10. [Sources](#10-sources)

## 1. The shape: one package, one config per project

```text
                  ┌──────────── @your-org/design-system ────────────┐
                  │  contract.css     semantic + component tokens   │
                  │  typography.css   type roles                    │
                  │  layout.css       spacing, radius, elevation    │
                  │  React            DesignSystemProvider, hooks   │
                  │  CLI              ds build · ds check           │
                  │  defineConfig()   typed config                  │
                  └───────────────┬─────────────────┬───────────────┘
                     pnpm add     │                 │     pnpm add
                 (same version)   ▼                 ▼   (same version)
┌───────────────── Project A ──────────────┐   ┌───────────────── Project B ──────────────┐
│ design-system.config.ts                  │   │ design-system.config.ts                  │
│   brand: '#2563eb'  highlight: '#f59e0b' │   │   brand: '#0f766e'  highlight: '#7c3aed' │
│   neutral: '#64748b' …                   │   │   neutral: '#78716c' …                   │
│                 │ ds build               │   │                 │ ds build               │
│                 ▼                        │   │                 ▼                        │
│ styles/theme.generated.css  (blues)      │   │ styles/theme.generated.css  (teals)      │
│ styles/index.css  imports package + theme│   │ styles/index.css  imports package + theme│
│ app.provider.tsx  <DesignSystemProvider> │   │ app.provider.tsx  <DesignSystemProvider> │
└──────────────────────────────────────────┘   └──────────────────────────────────────────┘
```

| Lives in the package (shared)                   | Lives in each project (A ≠ B)               |
| ----------------------------------------------- | ------------------------------------------- |
| Semantic → step mapping (`contract.css`)        | Seeds (`design-system.config.ts`)           |
| `@theme inline` registrations (the utilities)   | Generated scales (`theme.generated.css`)    |
| Type roles, spacing, radius, elevation defaults | Overrides of those, only if needed          |
| Provider, hooks, HOC, token-name types          | Where the provider is mounted               |
| Shared components, as a shadcn registry (§5.1)  | Copied-in components, updated on demand     |
| Scale generator, contrast checker (CLI)         | Running them; the recorded contrast results |

Because the contract is identical, a component written against `bg-primary-soft` works in A and
B unchanged, and a fix to the contract reaches both on the next package upgrade.

## 2. The config file

A typed TypeScript file at each project's root, in the style of `vite.config.ts`.

### 2.1 Project A

```ts
// project-a/design-system.config.ts
import { defineConfig } from '@your-org/design-system/config';

export default defineConfig({
  seeds: {
    neutral: '#64748b', // slate, cool
    brand: '#2563eb', // blue
    highlight: '#f59e0b', // amber
    success: '#15803d',
    warning: '#f59e0b',
    danger: '#dc2626',
    info: '#0369a1',
  },
  output: 'src/styles/theme.generated.css',
});
```

### 2.2 Project B

```ts
// project-b/design-system.config.ts
import { defineConfig } from '@your-org/design-system/config';

export default defineConfig({
  seeds: {
    neutral: '#78716c', // stone, warm
    brand: '#0f766e', // teal
    highlight: '#7c3aed', // violet
    success: '#15803d',
    warning: '#d97706',
    danger: '#e11d48',
    info: '#2563eb',
  },
  output: 'src/styles/theme.generated.css',
});
```

The two files differ only in `seeds`. That is the whole difference between A and B.

### 2.3 All options

Everything except `seeds` is optional and has the default from README_DESIGN_SYSTEM.md.
Every length (`spacing.base`, `layout.*`, `radius.*`, `typography.*.size`) is a `rem` string;
the schema rejects `px` (README_DESIGN_SYSTEM.md §2.2 rule 10). `typography.*.lineHeight` is a
unitless number; the schema rejects a value with a unit.

```ts
export interface DesignSystemConfig {
  /** The seven seeds. A string seeds both themes; { light, dark } sets the dark step 9 directly. */
  seeds: Record<
    'neutral' | 'brand' | 'highlight' | 'success' | 'warning' | 'danger' | 'info',
    string | { light: string; dark: string }
  >;
  neutralTint?: number; // 0–1, default 0
  surface?: { card?: { light?: 'neutral-1' | 'neutral-2'; dark?: 'neutral-1' | 'neutral-2' } }; // default neutral-1 / neutral-2
  scrim?: { light?: number; dark?: number }; // default 0.45 / 0.6
  shadow?: { color?: 'black' | 'neutral'; strength?: { light?: number; dark?: number } }; // color applies to light; dark is always black
  charts?: Partial<Record<'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5', string>>; // only to fix a ds check warning
  fonts?: { sans?: string; heading?: string; mono?: string };
  typography?: Partial<Record<TypeRole, Partial<TypeRoleValue>>>;
  spacing?: { base?: string };
  layout?: Partial<Record<LayoutToken, string>>;
  radius?: { base?: string; chip?: string; tile?: string; card?: string; sheet?: string };
  output: string; // where `ds build` writes the CSS
}
```

Why TypeScript:

- **Typed.** `defineConfig` autocompletes keys and rejects an unknown scale or role at edit time.
- **Validated.** The CLI re-checks the object with a schema (Zod) before generating, so a
  malformed colour fails with a clear message.
- **Familiar.** Same shape as `vite.config.ts` and `vitest.config.ts`.
- **Reviewable.** A rebrand is a diff of a few lines; the generated CSS diff shows its effect.

A JSON file (`design-system.config.json` with a `$schema` URL for editor validation) works the
same way for teams that want no code in config.

## 3. From config to CSS

Semantic utilities read CSS variables (`bg-primary` → `var(--primary)` → `var(--brand-9)`), so
scale values can arrive at build time or at run time. Tailwind only needs the `@theme inline`
registrations, which the package's `contract.css` already provides.

| Option                          | How                                                                            | Pros                                                                            | Cons                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **A. CLI, committed output** ✅ | `ds build` writes `theme.generated.css`; the project commits it and imports it | Plain static CSS; no runtime cost; no flash; the diff shows every colour change | One command after a config change (`ds check` in CI catches a forgotten one)                  |
| B. Vite plugin                  | A plugin reads the config and serves a virtual CSS module                      | No generated file; always in sync                                               | Ties the package to Vite; the theme is invisible in review                                    |
| C. Runtime injection            | The provider takes the config and writes the scales into a `<style>` tag       | Theme can change without a rebuild (per tenant, per user)                       | Colours depend on JS; the page can flash before the script runs; the generator ships to users |

**Recommended: A.** Each project's theme stays visible in its own repo and the build stays
untouched. Option C remains possible later for white-labelling inside one app: because the
contract holds no values, overriding `--brand-*` on a container re-themes everything inside it.

`ds check` (run in CI or a pre-push hook) fails when:

1. The generated file differs from what the config would produce (someone forgot `ds build`,
   or hand-edited the output).
2. Any pair in README_DESIGN_SYSTEM.md §11 misses its minimum, in either theme. It prints the
   pair, the theme and the ratio.

It also **warns** (without failing) when two chart tokens are closer than ΔE 0.1 in OKLab,
the signal to set `charts` in the config (README_DESIGN_SYSTEM.md §5).

`ds swatch` writes one static HTML page (`design-system-swatch.html`, not committed) showing
every scale step and every role in solid, soft and text form, in light and dark side by side,
with each §11 pair's ratio printed under it. It is the review step for a seed change: ratios
catch unreadable pairs, the swatch catches colours that clash.

## 4. The package repository

```text
design-system/
├── package.json                  @your-org/design-system · exports · bin: ds
├── src/
│   ├── config/
│   │   ├── define-config.ts      defineConfig() and DesignSystemConfig
│   │   └── schema.ts             Zod schema
│   ├── generate/
│   │   ├── scale.ts              seed → 12 steps + contrast, light and dark (OKLCH)
│   │   ├── contrast.ts           WCAG ratio and the §11 pair list
│   │   └── write-css.ts          scales → theme.generated.css
│   ├── cli/
│   │   └── index.ts              ds build · ds check · ds swatch
│   └── react/
│       ├── DesignSystemProvider.tsx   wraps next-themes; { mode, resolvedMode, setMode }
│       ├── useDesignSystem.ts
│       ├── withDesignSystem.tsx
│       └── tokens.ts             SemanticColor, TypeRole, StatusTone name unions
├── css/
│   ├── contract.css              semantic + component tokens, @theme inline
│   ├── typography.css            type roles in @theme
│   └── layout.css                spacing, layout, radius, elevation in @theme
├── docs/                         the three README_* documents
├── registry/
│   ├── registry.json             shadcn registry index (§5.1)
│   └── status-badge/             one folder per shared component
├── examples/
│   ├── project-a.config.ts       used by the package's own tests
│   └── project-b.config.ts
└── .changeset/                   release notes per change
```

The `examples/` configs double as tests: the package's CI runs `ds check` on both, so a
generator change that breaks either example theme fails before release.

`package.json` essentials:

```json
{
  "name": "@your-org/design-system",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/react/index.d.ts",
      "default": "./dist/react/index.js"
    },
    "./config": {
      "types": "./dist/config/define-config.d.ts",
      "default": "./dist/config/define-config.js"
    },
    "./contract.css": "./css/contract.css",
    "./typography.css": "./css/typography.css",
    "./layout.css": "./css/layout.css"
  },
  "bin": { "ds": "./dist/cli/index.js" },
  "files": ["dist", "css"],
  "peerDependencies": {
    "react": ">=19",
    "next-themes": ">=0.4",
    "tailwindcss": ">=4"
  },
  "publishConfig": { "registry": "https://npm.pkg.github.com" }
}
```

Each JS entry lists `types` first, so TypeScript resolves the declarations under
`moduleResolution: "bundler"` or `"nodenext"`. The CSS entries need none.

React, `next-themes` and Tailwind are **peer** dependencies, so each project keeps one copy at
its own version.

## 5. Setting up a project

The same five steps for A, B, or a new C.

```bash
pnpm add @your-org/design-system
```

1. **Config.** Create `design-system.config.ts` with the project's seeds (§2).
2. **Generate.** `pnpm ds build` writes the theme file. Commit it.
3. **Styles.** Import the package CSS, then the project theme:

   ```css
   /* src/styles/index.css */
   @import 'tailwindcss';
   @import 'tw-animate-css';
   @import 'shadcn/tailwind.css';
   @import '@your-org/design-system/contract.css';
   @import '@your-org/design-system/typography.css';
   @import '@your-org/design-system/layout.css';
   @import './theme.generated.css';
   ```

4. **Provider.** Wrap the app:

   ```tsx
   import { DesignSystemProvider } from '@your-org/design-system';

   export const AppProvider = ({ children }: { children: ReactNode }) => (
     <DesignSystemProvider>{children}</DesignSystemProvider>
   );
   ```

5. **Guard.** Add the scripts and run the check in CI:

   ```json
   { "scripts": { "ds:build": "ds build", "ds:check": "ds check" } }
   ```

### 5.1 Shared components

The package ships no components. Components reach a project by **copy-in**, the shadcn way:

| Source                       | What                                                                                      | How                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| shadcn CLI                   | Stock primitives: button, dialog, sidebar, …                                              | `pnpm dlx shadcn add button`; never edited                        |
| The system's shadcn registry | Shared custom components built on the tokens: `StatusBadge`, `PageTitle`, `EmptyState`, … | `pnpm dlx shadcn add https://<registry-host>/r/status-badge.json` |

The registry lives in the design-system repo (`registry/`), is built with `shadcn build`, and is
served as static JSON (GitHub Pages or any static host). Each item declares its dependencies
(other registry items, npm packages), so one command brings everything a component needs.

Why copy-in rather than shipping components inside the npm package:

- The files land in the project's own `components/`, so Tailwind scans them with no `@source`
  setup and no pnpm path issues.
- A project adopts a component update when it chooses (`shadcn add --overwrite` and a diff
  review), the same way it already updates stock shadcn components.
- Components use only semantic tokens, so the copied code is identical in A and B.

The trade-off: a fix to a shared component isn't automatic; each project re-adds it. If that
becomes painful, move the components into the npm package and add an `@source` line pointing at
them (Tailwind skips `node_modules` when scanning for classes; with pnpm, check the path
resolves under `node_modules/.pnpm`).

## 6. Publishing and installing

| Way                    | Install                                         | Pros                                                       | Cons                                                                               |
| ---------------------- | ----------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **GitHub Packages** ✅ | Scope → registry in `.npmrc`, then `pnpm add`   | Real versions, `pnpm update` works, built `dist` published | Every machine and CI needs a classic personal access token with `read:packages`    |
| Git dependency         | `pnpm add github:your-org/design-system#v1.2.0` | No registry; no token for a public repo                    | Built on install (`prepare`) or `dist` committed; slow installs; no version ranges |
| Public npm             | `pnpm add @your-org/design-system`              | No token                                                   | Public code; npm organisation needed                                               |

GitHub Packages requires a scoped name. The token never goes in a committed file:

```ini
# .npmrc (committed, in A and in B)
@your-org:registry=https://npm.pkg.github.com

# ~/.npmrc (each developer) or a CI secret
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Releases: [Changesets](https://github.com/changesets/changesets) records each change and its
semver bump; a GitHub Action publishes on merge to `main`.

## 7. Day-to-day workflows

| Situation                                 | Where        | Steps                                                                                                  | Affects      |
| ----------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------ | ------------ |
| A rebrands from blue to indigo            | Project A    | Change `seeds.brand` → `ds build` → `ds check` → review the swatch → commit                            | A only       |
| B wants warmer greys                      | Project B    | Change `seeds.neutral` or `neutralTint` → `ds build` → `ds check`                                      | B only       |
| A new token (`chart-6`)                   | Package      | Add to contract + docs → minor release → A and B upgrade when ready                                    | Both, opt-in |
| The generator's lightness targets improve | Package      | Change generator → package CI checks both example configs → minor release → projects re-run `ds build` | Both, opt-in |
| Rename a semantic token                   | Package      | Keep the old name as an alias → major release with a migration note → remove alias next major          | Both         |
| Start Project C                           | Project C    | §5, five steps                                                                                         | C only       |
| Contrast check fails after a seed change  | That project | Move the seed's lightness, not a step (README_SEMANTIC_COLORS.md §8)                                   | That project |

## 8. Versioning the contract

The contract (token names, step mapping, contrast minimums, config shape) is the package's
public API. Semver follows it:

| Change                                                                     | Version   |
| -------------------------------------------------------------------------- | --------- |
| Rename or remove a semantic token; change which step a token reads         | **major** |
| Change a step's job; raise a contrast minimum; remove a config option      | **major** |
| Add a token, a colour role, a type role, a layout token, a config option   | minor     |
| Generator change that shifts colours but keeps every contract pair passing | minor     |
| Fixes, docs                                                                | patch     |

A and B pin a range (`^1.2.0`) and upgrade on purpose. A major upgrade in A doesn't force B.

## 9. Alternatives

| Alternative                        | What it is                                                                                                                     | Verdict                                                                                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **shadcn registry theme**          | The repo hosts a `registry:theme` item whose `cssVars` (`light`, `dark`, `theme`) the shadcn CLI merges into the project's CSS | Fits the shadcn workflow, but the CSS is **copied**: no updates, no generator, no contrast check. Good for a one-off theme, not a maintained contract |
| **DTCG tokens + Style Dictionary** | Seeds and scales as W3C Design Tokens JSON (stable format since 2025.10), built to CSS and other platforms by Style Dictionary | Worth it when tokens must also reach Figma or native apps. For web-only projects the TS config is simpler, and can export DTCG later                  |
| **Copy the CSS into each project** | No package; A and B each keep their own stylesheet                                                                             | Drifts on the first change; every fix is applied twice                                                                                                |
| **Runtime theming only**           | The provider takes the config and injects CSS (§3, option C)                                                                   | Keep in reserve for per-tenant themes inside one app                                                                                                  |

## 10. Sources

- [Tailwind CSS: Detecting classes in source files (`@source`, node_modules)](https://tailwindcss.com/docs/detecting-classes-in-source-files)
- [Tailwind issue #16939: `@source` and pnpm](https://github.com/tailwindlabs/tailwindcss/issues/16939)
- [shadcn: registry-item.json (`cssVars`, `registry:theme`)](https://ui.shadcn.com/docs/registry/registry-item-json)
- [shadcn: registry examples](https://ui.shadcn.com/docs/registry/examples)
- [GitHub Docs: Working with the npm registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)
- [W3C DTCG: Design Tokens Format Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/)
- [W3C DTCG: Design Tokens Resolver Module 2025.10 (light/dark contexts)](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)
- [`@adobe/leonardo-contrast-colors` on npm](https://npmjs.com/package/@adobe/leonardo-contrast-colors)
