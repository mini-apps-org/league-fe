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

Folders, module anatomy and import rules live in `src/docs/README_STRUCTURE.md`. Conventions and
techniques go in `src/docs/` as `README_<TOPIC>.md`.

@src/docs/README_STRUCTURE.md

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

The full token reference (tiers, typography scale, semantic tokens) is
`src/docs/README_DESIGN_SYSTEM.md`.

Tokens live in `src/app/styles/index.css` (`:root` and `.dark`), taken from the
[Sessions Redesign](https://claude.ai/artifact/H5CEqSxUJhtAB8d9Q3Msio): blue `primary`, yellow
`highlight`, Be Vietnam Pro, 8px radius. No colours outside that list. shadcn's `accent` is the
neutral hover surface, so brand yellow is `highlight`. The legacy names (`ok`, `warn`, `chip`,
`sunken`, `line`) alias the new palette until their callers are rebuilt. Status badges take
their colours from `src/shared/utils/status-colors.ts`.
