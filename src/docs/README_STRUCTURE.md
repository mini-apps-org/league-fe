# Source structure

Feature-based. A domain's code lives in one `src/modules/<domain>/` folder; code that is not
about one domain lives in `src/shared/`. Route components live in `src/pages/` and only compose
what modules and shared export.

## Folder tree

```text
league-fe/
├── plans/                              Dated feature plans: YYYYMMDD-name/plan-N-*.md
├── public/                             PWA manifest, icons, sw.js
├── Makefile                            make ui (the style guide), dev, build, format
├── ui.html, vite.ui.config.ts          The style guide's entry and dev server (port 5175)
└── src/
    ├── main.tsx                        Vite entry: renders <App/>, registers the service worker
    │
    ├── app/                            App bootstrap — imported by main.tsx
    │   ├── App.tsx
    │   ├── register-sw.ts
    │   ├── providers/
    │   │   └── app.provider.tsx        Theme + TanStack Query providers
    │   ├── locales/                    Also imported by shared/configs/i18n
    │   │   ├── en.json
    │   │   └── vi.json
    │   └── styles/
    │       ├── index.css               Imports, fonts, animations, base layer
    │       ├── scales.css              The colour scales: the only colour values
    │       ├── contract.css            Semantic, role and component tokens
    │       └── typography.css, layout.css   Type roles; radius, layout tokens, density
    │
    ├── components/                     Design primitives, no app logic
    │   ├── ui/                         Stock shadcn from the CLI — never hand-edited
    │   │   ├── button.tsx
    │   │   └── …
    │   └── icons/
    │       ├── index.ts                Every icon: lucide re-exports + custom marks
    │       └── ProgressRing.tsx        A mark drawn from props (SVG that a static file can't hold)
    │
    ├── docs/                           Codebase docs only: design system, conventions, structure,
    │                                   process. README_<TOPIC>.md
    │
    ├── modules/                        One folder per domain
    │   ├── auth/  division/  match/  player/  session/
    │   └── team/                       ← anatomy of a module
    │       ├── index.ts                Public surface — the only import path from outside
    │       ├── services/
    │       │   ├── team.api.ts         TeamAPI class over BaseAPI
    │       │   ├── team.endpoint.ts    Endpoint paths
    │       │   ├── team.type.ts        Request / response types
    │       │   ├── team.hook.ts        queryOptions factories, query + mutation hooks
    │       │   └── roster.hook.ts      Split by sub-resource once a hook file passes 300 lines
    │       ├── components/             Domain UI (TeamsTable, TeamCreateDrawer, …)
    │       ├── hooks/                  Domain UI hooks (useTeamFilters, …)
    │       ├── utils/                  Pure domain helpers
    │       ├── docs/                   (match, auth) Docs about the domain: README_<TOPIC>.md
    │       ├── constants/              (auth) role constants
    │       └── guards/                 (auth only) RequireAuth, RequireRole, RequirePermission, PermissionGate
    │
    ├── pages/                          Route components
    │   ├── router.tsx
    │   ├── layout/
    │   │   ├── app.layout.tsx          App shell: sidebar, header, outlet
    │   │   └── legal.layout.tsx
    │   ├── team/
    │   │   ├── teams.page.tsx          <name>.page.tsx
    │   │   └── …
    │   └── audit/ auth/ division/ errors/ fee/ legal/ match/
    │       player/ profile/ schedule/ session/ standings/
    │
    ├── styleguide/                     Dev-only style guide (make ui), never built
    │
    └── shared/                         Domain-free code used by several modules or pages
        ├── components/                 PageTitle, EmptyState, ResponsiveDrawer, app shell parts…
        ├── hooks/                      useMobile, useDebouncedCallback, usePageTitle, …
        ├── utils/                      errors, csrf, format, paging, sort, navigate, status-colors
        ├── constants/
        │   └── index.ts                ROLE, ROUTES, NAV_SECTIONS — import from here
        ├── design-system/              Theme runtime: DesignSystemProvider, useDesignSystem,
        │                               withDesignSystem, token name unions
        ├── configs/
        │   ├── axios.ts                The axios instance
        │   ├── query-client.ts
        │   └── i18n/                   index.ts, i18next.d.ts
        ├── services/
        │   ├── api.base.ts             BaseAPI
        │   ├── api.constant.ts         /api/v1 prefix, API_BASE
        │   ├── storage.type.ts         KeyValueStorage: the async get / set / remove shape
        │   ├── storage.indexed-db.ts     IndexedDBStorage
        │   └── storage.local.ts        LocalStorage (JSON under a key prefix)
        └── types/
            ├── api.ts                  Cross-module API types
            └── errors.ts               Mirrors league-be's error-code registry
```

## Folder table

The same structure as a lookup table.

| Path                         | Holds                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/main.tsx`               | Vite entry: renders `<App/>`, registers the service worker                                                                                  |
| `src/app/`                   | `App.tsx`, `providers/app.provider.tsx`, `locales/` (en, vi), `styles/` (`index.css` plus the token files)                                  |
| `src/components/ui/`         | Stock shadcn from the CLI. Only the colours are customised, through `index.css` tokens                                                      |
| `src/components/icons/`      | Every icon, re-exported from lucide, plus custom marks                                                                                      |
| `src/docs/`                  | Docs about the codebase itself: design system, conventions, rules, structure, process. `README_<TOPIC>.md`                                  |
| `src/modules/<domain>/docs/` | Docs about one domain (match: innings, put-up, take-over; auth: the auth model). `README_<TOPIC>.md`                                        |
| `src/modules/<domain>/`      | auth, division, match, player, session, team. See [Module anatomy](#module-anatomy)                                                         |
| `src/shared/components/`     | Domain-free UI used by several modules or pages                                                                                             |
| `src/shared/hooks/`          | Domain-free hooks (`useMobile`, `useDebouncedCallback`, `usePageTitle`, …)                                                                  |
| `src/shared/utils/`          | Pure helpers: errors, csrf, format, paging, sort, navigate, status-colors                                                                   |
| `src/shared/design-system/`  | `DesignSystemProvider` (wraps next-themes), `useDesignSystem`, `withDesignSystem`, `TypeRole` / `SemanticColor` unions                      |
| `src/styleguide/`            | The style guide served by `make ui` (`vite.ui.config.ts`, `ui.html`). Dev only, not in `pnpm build`                                         |
| `src/shared/constants/`      | `ROLE`, `ROUTES`, `NAV_SECTIONS`. Import from `@/shared/constants`                                                                          |
| `src/shared/configs/`        | Library setup: axios instance, query client, i18n (`index.ts`, `i18next.d.ts`)                                                              |
| `src/shared/services/`       | `api.base.ts` (`BaseAPI`), `api.constant.ts` (the shared `/api/v1` prefix, `API_BASE`), `storage.*.ts` (`IndexedDBStorage`, `LocalStorage`) |
| `src/shared/types/`          | Cross-module API types; `errors.ts` mirrors league-be's error-code registry                                                                 |
| `src/pages/`                 | Route components (`<name>.page.tsx`), `layout/` (app shell, legal layout), `router.tsx`                                                     |
| `plans/`                     | Dated feature plans: `YYYYMMDD-name/plan-N-*.md`                                                                                            |

## Import direction

Arrows point from the importer to what it imports. Nothing imports upward, apart from the two exceptions in the table below.

```mermaid
flowchart TD
    main["main.tsx"] --> app["app/"]
    app --> pages["pages/"]
    pages --> modules["modules/&lt;domain&gt;<br/>(via index.ts only)"]
    pages --> shared["shared/"]
    modules --> shared
    modules --> components["components/<br/>ui · icons"]
    shared --> components
    modules -. "another module,<br/>via its index.ts" .-> modules
```

```text
main.tsx ─▶ app/ ─▶ pages/ ─┬─▶ modules/<domain>  (index.ts only) ─┐
                            │                                       ├─▶ shared/ ─▶ components/
                            └───────────────────────────────────────┘
```

The rules behind the arrows:

| Rule                                                                                                                                                               | Enforced by                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Outside a module, import only `@/modules/<domain>`. Inside it, use relative paths                                                                                  | `[lint]` `no-restricted-imports` (module boundary) |
| `axios` is imported only by `shared/configs/axios.ts` and `shared/services/`                                                                                       | `[lint]` `no-restricted-imports`                   |
| Requests go through a module's `services/<domain>.api.ts`, never from a component                                                                                  | Review                                             |
| `components/ui/` is CLI output; restyle through `index.css` tokens or at the call site                                                                             | Review; the folder is ignored by lint              |
| `app/` is imported only by `main.tsx`. Exceptions: `shared/configs/i18n` loads `app/locales/*.json`; `styleguide/main.tsx` loads `app/styles/index.css`            | Review                                             |
| `shared/` holds no domain logic. Exception: the app-shell parts (`AppHeader`, `AppNav`, `AppSidebar`, `AccountMenu`) read the signed-in user from `@/modules/auth` | Review                                             |

## Module anatomy

A module holds `services/` (`<domain>.api.ts` class over `BaseAPI`, `<domain>.endpoint.ts`,
`<domain>.type.ts`, `<domain>.hook.ts` with its `queryOptions` factories and query/mutation
hooks), plus `components/`, `hooks/`, `utils/` and, in auth, `guards/` and `constants/`. A
module creates only the folders it needs (`match/` has no `hooks/`).

A module's `docs/` holds the docs about its domain, as `README_<TOPIC>.md`: how the league
plays, counts or decides something, or how the domain works, and how the code follows it
(`match/docs/`: `README_INNINGS.md`, `README_PUT_UP.md`, `README_TAKEOVER.md`; `auth/docs/`:
`README.md`, the auth model). A doc about how the codebase as a whole is built (design system,
conventions, structure, process) goes in `src/docs/`.

A hook file that would pass 300 lines splits by sub-resource (`team.hook.ts` +
`roster.hook.ts`).

`index.ts` is the module's public surface: export what pages and other modules need, nothing
else.

## Where does a new file go?

```text
Is it about one domain (team, match, …)?
├── yes → src/modules/<domain>/
│         ├── talks to the API?      → services/
│         ├── renders UI?            → components/
│         ├── a React hook for UI?   → hooks/
│         ├── a pure function?       → utils/
│         └── a doc about it?        → docs/README_<TOPIC>.md
└── no  → Is it a route?
          ├── yes → src/pages/<area>/<name>.page.tsx (+ router.tsx)
          └── no  → src/shared/{components,hooks,utils,constants,configs,types}/
                    (a stock shadcn primitive → pnpm dlx shadcn add → src/components/ui/)
```

## Naming

| Kind          | Pattern                      | Example                       |
| ------------- | ---------------------------- | ----------------------------- |
| Component     | `PascalCase.tsx`             | `TeamCreateDrawer.tsx`        |
| Hook          | `useCamelCase.ts`            | `useTeamFilters.ts`           |
| Page          | `<name>.page.tsx`            | `teams.page.tsx`              |
| Layout        | `<name>.layout.tsx`          | `app.layout.tsx`              |
| Provider      | `<name>.provider.tsx`        | `app.provider.tsx`            |
| Service files | `<domain>.<role>.ts`         | `team.api.ts`, `team.hook.ts` |
| Shared API    | `api.<role>.ts`              | `api.base.ts`                 |
| Constants     | `<name>.constant.ts`         | `routes.constant.ts`          |
| Pure helper   | `kebab-case.ts`              | `status-colors.ts`            |
| Test          | next to its file, `.test.ts` | `format.test.ts`              |
| Doc           | `README_<TOPIC>.md`          | `README_STRUCTURE.md`         |
