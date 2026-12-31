## Why

<!-- What problem does this solve, for whom? At most 3 sentences. -->

## Links

- Ticket:
- Backend PR: <!-- the league-be PR this depends on, and whether it must ship first; "none" otherwise -->
- Design: <!-- the Claude Design canvas and the artboards this follows; "none" for a non-UI change -->
- External docs / references: <!-- library docs, specs or other references -->

## What changed

<!-- Group by behaviour or by module (modules/<domain>), shared/ and pages/, not file by file. Call out anything a reviewer must not miss:
- i18n keys added or removed (en.json and vi.json together)
- a new league-be error code (ERROR_CODE in src/shared/types/errors.ts, plus en and vi copy)
- design tokens (src/app/styles/), lint rules, config, env vars or dependencies -->

-

**Intentionally unchanged:** <!-- what a reviewer might fear moved: routes, i18n keys, API request/response types, query keys, stored data -->

## Blast radius

- **Level:** <!-- ROOT (src/app/, shared/configs, shared/services, shared/design-system, axios interceptors, router, auth guards, eslint/vite config, public/sw.js) / TRUNK (one module, e.g. src/modules/match) / LEAF (one component, hook or page) -->
- **What must not change:** <!-- route paths, i18n keys, the request/response shapes league-be expects, error-code handling, localStorage / IndexedDB keys and formats -->
- **How far can failure travel:** <!-- which pages and modules import this, and what a user sees if it breaks ("nobody can sign in", "scores don't save") -->
- **Gate / rollback:** <!-- plain revert, or not: a stored-data format change, a service worker cache (public/sw.js), a league-be change that must ship first -->

## How to test

<!-- Numbered steps against `pnpm dev` and league-be: the route, the role you sign in as, what to do, and the expected result on screen. For a change that calls the API, include the request and the expected status / error code, and at least one failure path. -->

1.

## Useful code paths

<!-- The few files a reviewer should open first, most important first. -->

-

## Validation

<!-- Tick only what you ran on the final commit. Leave a box unticked if it was not run, and say why. -->

- [ ] `pnpm format:check`
- [ ] `pnpm lint` (zero warnings)
- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm build` (with `VITE_API_URL` set)
- [ ] Checked in the running app (`pnpm dev` against league-be) at 360-430px, in VI and EN, light and dark (for UI changes)
- [ ] Compared with the design artboards at the same width (for UI changes)

## Proof

<!-- Before/after screenshots or a short recording (light and dark for UI changes), and for API work the network request/response of the happy path and at least one failure path. Paste only what you produced. -->
