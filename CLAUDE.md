# league-fe

Bida League PWA. Vite + React 19 + TypeScript (strict) + Tailwind 4 + shadcn (radix-nova) +
TanStack Query + i18next (en, vi). Backend: league-be on http://localhost:9200 (`VITE_API_URL`).

## Commands

`pnpm dev` (port 5174) · `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm format` · `pnpm build`

Run lint, typecheck and test before calling work done. Write new tests only when the user asks
for them. `pnpm build` needs `VITE_API_URL` set
(see `.env.example`).

Git hooks (husky): pre-commit runs lint-staged + typecheck, commit-msg runs commitlint
(Conventional Commits: `type(scope): lowercase subject`), pre-push runs the tests. Never bypass
them with `--no-verify`.

## Layout

Feature-based. A domain's code lives in one `src/modules/<domain>/` folder; code that is not
about one domain lives in `src/shared/`.

| Path                     | Holds                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `src/main.tsx`           | Vite entry: renders `<App/>`, registers the service worker                              |
| `src/app/`               | `App.tsx`, `providers/app.provider.tsx`, `locales/` (en, vi), `styles/index.css`        |
| `src/components/ui/`     | Stock shadcn from the CLI. Only the colours are customised, through `index.css` tokens  |
| `src/components/icons/`  | Every icon, re-exported from lucide, plus custom marks                                  |
| `src/modules/<domain>/`  | auth, division, match, player, session, team. See below                                 |
| `src/shared/components/` | Domain-free UI used by several modules or pages                                         |
| `src/shared/hooks/`      | Domain-free hooks (`useMobile`, `useDebouncedCallback`, `usePageTitle`, …)              |
| `src/shared/utils/`      | Pure helpers: errors, csrf, format, paging, sort, navigate, status-colors               |
| `src/shared/constants/`  | `ROLE`, `ROUTES`, `NAV_SECTIONS`. Import from `@/shared/constants`                      |
| `src/shared/configs/`    | Library setup: axios instance, query client, i18n (`index.ts`, `i18next.d.ts`)          |
| `src/shared/services/`   | `BaseAPI` and the shared `/api/v1` prefix and `API_BASE`                                |
| `src/shared/types/`      | Cross-module API types; `errors.ts` mirrors league-be's error-code registry             |
| `src/pages/`             | Route components (`<name>.page.tsx`), `layout/` (app shell, legal layout), `router.tsx` |
| `plans/`                 | Dated feature plans: `YYYYMMDD-name/plan-N-*.md`                                        |

A module holds `services/` (`<domain>.api.ts` class over `BaseAPI`, `<domain>.endpoint.ts`,
`<domain>.type.ts`, `<domain>.hook.ts` with its `queryOptions` factories and query/mutation
hooks), plus `components/`, `hooks/`, `utils/` and, in auth, `guards/`. A hook file that would
pass 300 lines splits by sub-resource (`team.hook.ts` + `roster.hook.ts`).

`index.ts` is the module's public surface. Outside the module, import only `@/modules/<domain>`
(`[lint]` `no-restricted-imports`); inside it, use relative paths.

## Auth model

- The session is the HttpOnly `sid` cookie. Never infer auth from `document.cookie`; ask
  `GET /api/v1/me`.
- Mutating requests echo the `csrf` / `__Host-csrf` cookie into `X-CSRF-Token`
  (`src/shared/utils/csrf.ts`).
- Any 401 is terminal (there is no refresh): the axios interceptor hard-redirects to `/login`,
  except for `/me`, where `RequireAuth` renders `<Navigate>` instead.
- Google sign-in is a full-page navigation (`<a href>`), never XHR.

## Errors

Every failure becomes an `ApiRequestError` (`src/shared/utils/errors.ts`). Show it with
`messageFor(err)`, never `err.message`. A new league-be error code needs `ERROR_CODE` plus en and vi copy in the
same change.

## Forms

react-hook-form with Zod (`zodResolver`), rendered with the shadcn `field` primitives. Zod
messages are i18n keys, translated where the error is shown.

## Palette

Tokens live in `src/app/styles/index.css` (`:root` and `.dark`), taken from the
[Sessions Redesign](https://claude.ai/artifact/H5CEqSxUJhtAB8d9Q3Msio): blue `primary`, yellow
`highlight`, Be Vietnam Pro, 8px radius. No colours outside that list. shadcn's `accent` is the
neutral hover surface, so brand yellow is `highlight`. The legacy names (`ok`, `warn`, `chip`,
`sunken`, `line`) alias the new palette until their callers are rebuilt. Status badges take
their colours from `src/shared/utils/status-colors.ts`.
