## Summary

`/admin/divisions` was a "coming soon" stub, and the division pickers only knew a division's id and name. This PR builds the Divisions screens from the "MViP League UI" canvas (p14) inside the new feature-based layout (`src/modules/division/`), against league-be's division routes. It also renames the create/edit/delete drawers of every module so the entity comes first (`TeamEditDrawer`, not `EditTeamDrawer`).

- **Divisions list** (`/admin/divisions`): a session picker in the header (kept in `?session_id=`, defaulting to the session in progress), a week strip that groups the session's divisions by night with a slots/open summary, search, filters for format, night and status, sortable columns, a mobile filter sheet, and table (desktop) / cards (mobile). Search, filters and sort live in the URL. Loading, empty session, no matches, sessions failed and divisions failed are all handled.
- **New / Edit division drawers**: name, format, night (seven toggle buttons showing how many divisions already play each night), start time, team limit, roster min/max and skill-level cap, with Zod validation (unique name in the session, min ≤ max, team limit not below the current team count) and a "Fix N fields" summary. Edit adds the status (`DRAFT`, `OPEN`, `IN_PLAY`, `COMPLETED`) and sends only the fields that differ from the division as the server last sent it. A new division opens on its details page.
- **Division details** (`/admin/divisions/:id`): header with status and "Fall 2026 · 8-Ball · Tuesdays at 19:30", settings at a glance with a team fill bar, a note linking the session's other divisions on the same night, and the division's teams (the Teams list with the division fixed: search, venue, sort, bulk delete, edit, delete). New team opens with the division locked. The details are keyed by division id, so moving to another division (a same-night link, Back) never carries an open drawer or a team selection over. Breadcrumb shows the division's name.
- **Delete division**: a division with teams gets an explanation instead of a button that would fail; an empty one gets a confirm drawer.
- **Shared and other modules**:
  - `ApiRequestError` now keeps the error body's `details` (unparsed), so a same-night 409 can name its players.
  - New `primary` status tone (blue), used for a division in play.
  - Team create/delete (single and bulk) also refresh the divisions, since they change `team_count`.
  - `TeamsToolbar` takes `isDivisionFixed` (hides the division filter) and `TeamCreateDrawer` takes `isDivisionLocked`.
  - Removed the unused `fetchSessionDivisions` / `useSessionDivisions` / `leagueQueries.divisions` (session) and `fetchDivisions` (match), and the old camelCase `Division` type. `Division` now mirrors league-be's response.
- **Rename (refactor commit, no behaviour change)**: `CreateDivisionDrawer`, `EditDivisionDrawer`, `DeleteDivisionDrawer`, `CreatePlayerDrawer`, `EditPlayerDrawer`, `DeleteSessionDrawer`, `CreateTeamDrawer`, `EditTeamDrawer`, `DeleteTeamDrawer` become `Division…`, `Player…`, `Session…`, `Team…` + `Create`/`Edit`/`Delete` + `Drawer`, with their files, `…Props` interfaces, module `index.ts` exports and component READMEs. Hooks keep verb-first names (`useCreateTeam`).
- **Fix**: unique keys in `SessionTableSkeleton` (two cells shared a width class).
- **Intentionally unchanged**: i18n keys of existing screens, query keys of other modules, the `DivisionOption` shape the pickers read (now a `Pick` of `Division`).

### Known issues

- [ ] **Delete division calls a route league-be no longer serves.** `DivisionsAPI.deleteDivision` sends `DELETE /divisions/{id}`; league-be's `feat/division-feature` (`ac104ed`) replaced it with `DELETE /divisions` (body `{ "ids": [...] }`, 1–100 ids, always 200 with `deleted_ids` and `failed[]`, 409001 per id while it has teams) and `DELETE /divisions/permanent`. Fix: send `{ ids: [division.id] }` to `DIVISION_ENDPOINTS.DIVISIONS` and treat an entry in `failed` as the error.
- [ ] **A same-night clash shows a generic message.** league-be answers it with a bare 409001 and no `details.players`, so the Edit drawer can't list the players: it shows "That change conflicts with something that already exists.", or, when the name changed in the same save, wrongly marks the name as taken. Fix either side: league-be sends `details.players: [{ id, full_name, other_division_id, other_division_name }]`, or the drawer reports a 409 on a night change under Night.
- [ ] `DivisionDeleteDrawer`'s `onDeleted` prop has one caller that passes the same handler as `onClose`; drop it when the delete call is reworked.
- [ ] Bring a team over (copy a team from another division) is not in this PR: league-be doesn't serve the copy routes. Its earlier code sits in a local stash, in the pre-module layout.

## File changes

- `src/modules/division/` — the feature:
  - `services/` — `division.api.ts` (list, get, create, update, delete), `division.hook.ts` (`divisionQueries` options/list/detail, query and mutation hooks), `division.type.ts` (`Division`, `DivisionStatus`, `PlayDay`, inputs, `DivisionClashPlayer`).
  - `components/` (24) — list (`SessionDivisions`, `WeekStrip`, `DivisionsTable`, `DivisionCards`, `DivisionsToolbar`, `DivisionsFilterSheet`), form (`DivisionCreateDrawer`, `DivisionEditDrawer`, `DivisionFormFields`, `DivisionNightField`, `DivisionRosterFields`, `DivisionStatusField`, error summary and clash alert), details (`DivisionHeader`, `DivisionSettings`, `DivisionTeams`, `SameNightNote`, `DivisionPageName`), `DivisionDeleteDrawer`.
  - `hooks/` — `useDivisionFilters` (session, filters and sort in the URL), `useDivisionLabels`.
  - `utils/` — pure helpers: `division-filters` (filter, sort), `division-nights` (week strip, night counts, same-night), `division-schema` (Zod schema, form values, PATCH builder), `division-errors`, `division-paths`.
- `src/pages/division/` — `divisions.page.tsx` (replaces the stub), new `division.page.tsx`; `src/pages/router.tsx` and `routes.constant.ts` add `ADMIN_DIVISION`.
- `src/app/locales/en.json`, `vi.json` — 191 new keys (`divisions.*`, `common.weekday`, `common.weekdayShort`); en and vi have the same keys.
- `src/shared/utils/errors.ts`, `status-colors.ts` — `details` on `ApiRequestError`, `primary` tone.
- `src/modules/team/` — `team.hook.ts` (refresh divisions), `TeamsToolbar.tsx`, `TeamCreateDrawer.tsx`; `src/modules/session/services/*`, `src/modules/match/services/match.api.ts` — dead division fetchers removed.
- Rename commit — 9 drawer files across `division`, `player`, `session`, `team`, their `index.ts`, READMEs and pages.

## Testing results

- [x] `pnpm typecheck`
- [x] `pnpm lint`
- [x] `pnpm test` — 5 files, 50 tests passed
- [x] `pnpm build` — built in 740ms (with `VITE_API_URL=http://localhost:9200`)
- [ ] Checked in the browser at 360-430px, in VI and EN (for UI changes) — not done yet

Also checked:

- Edit division save, in a throwaway Testing Library test that rendered the real drawer with the API spied (not committed): renaming sends `PATCH {"name":"415 B"}`, clearing the team limit sends `{"max_teams":null}`, saving with nothing changed sends no request.
- The division and team modules import each other through their `index.ts`; a throwaway test confirmed the router and both modules evaluate at runtime (no circular-import error).
- Each commit typechecks on its own except the feature commit, which needs the rename commit before it (it imports `TeamEditDrawer` / `TeamDeleteDrawer`).
- `prettier --check .` passes.

## Notion tickets

- _link_
