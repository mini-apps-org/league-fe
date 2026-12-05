# Phase 4 — Players list

## Goal

Replace the `PlayersPage` stub at `/admin/players` with the p12 Players list: table on desktop,
cards on mobile, filters, and a New player drawer.

## Tasks

- [x] `src/queries/players.ts` (`PLAYER_KEYS`, `playerQueries.list` / `.detail`) and
      `src/hooks/usePlayers.ts`.
- [x] `src/hooks/usePlayerFilters.ts`: `q`, `skill_level`, `is_paid`, `team_status`, `sort` and
      `limit` in the URL. Every value is parsed through `src/lib/player-filters.ts`, so an
      unknown one means "no filter". `setFilters` applies the mobile sheet in one URL write.
- [x] `src/components/players/PlayersTable.tsx`: avatar, name (opens the profile), member ID or
      "No member ID", SL square, `FeeBadge`, teams this session (`PlayerTeamLinks`), date added.
      Player, Skill and Added sort from their headers.
- [x] `src/components/players/PlayerCards.tsx`: the mobile card with the same data.
- [x] `src/components/players/PlayersToolbar.tsx`: search, then the Skill, Fees and Team
      selects, then Sort (desktop). On mobile, search plus a "Filters, N on" button.
- [x] `src/components/players/PlayerFilterChips.tsx`: one removable chip per active filter,
      plus Clear all.
- [x] `src/components/players/PlayersFilterSheet.tsx`: the mobile filter-and-sort sheet, sort
      first, with Reset and Show players.
- [x] `src/components/players/CreatePlayerDrawer.tsx` + `PlayerFormFields.tsx`: react-hook-form
      + Zod (`src/lib/player-schema.ts`, messages as i18n ids), shadcn `field` primitives. A new
      player opens on their profile.
- [x] States: loading (table skeleton), empty (New player), filtered-empty (Clear all), load
      error (Try again), next-page error (`ErrorBanner`).
- [x] `ROUTES.ADMIN_PLAYER` (`/admin/players/:id`) and `getPlayerPath` in
      `src/lib/player-paths.ts`.
- [x] New player gated on `player.create`.
- [x] en + vi copy under `players.*`. The shared sort-header labels moved from
      `teams.roster.*` to `common.sort.*`.

## Deviations from the first draft

- **No nights strip and no "Free on Tuesday" filter.** The contract has no play days (phase 3),
  so both were dropped, as this phase's own note said to do. `NightsStrip.tsx` was not built.
- **No shared `FilterBar` / `FilterSheet` in `components/league/`.** The roster has search and
  sort only, while the Players list has three filter groups, so they share no filter UI yet.
  What both need was extracted instead: `SortableTableHead` (already shared) and the header-sort
  logic in `src/lib/sort.ts` (`getSortDirection`, `getNextSort`), which `roster-sort.ts` and
  `player-filters.ts` now both use.
- **The sheet's apply button says "Show players", not "Show 12 players".** The count for
  filters not yet applied would need an extra request per tap.
- **Member ID is an optional field on create**, not generated (phase 3).
- **Files sit in `src/pages/player/`** (`PlayersPage.tsx` exports `PlayersPage`), as decided on
  2026-12-01.

## Implementation notes

- Built like `TeamsPage`: toolbar, infinite scroll (`ScrollableTable`) and `LoadMoreFooter`.
- Radix `Select` can't hold `''` as an item value, so "Any" travels as `'any'` and maps back to
  `''` in `PlayersToolbar`.
- Roster writes on Team details (add, transfer, remove) now invalidate `PLAYER_KEYS.ALL`, because
  a player's teams show in this list and on the profile.

## Verify

- [x] `pnpm lint && pnpm typecheck && pnpm test` (101 tests passing).
- [ ] With league-be serving `/players`: reach every state (ready, loading, empty, error,
      filtered, new player) on desktop and at 390 px.
- [ ] Two filters plus a skill sort: two chips, the mobile button reads "Filters, 2 on", and the
      Skill header arrow agrees with Sort.
- [ ] Creating a player opens their profile, and the new row is in the list on the way back.
