# modules/player/components

UI for the admin **Players list** (`/admin/players`, `pages/player/players.page.tsx`) and
**Player profile** (`/admin/players/:id`, `pages/player/player.page.tsx`).

Components here render and collect input only. HTTP lives in `services/player.api.ts`, query factories
and query/mutation hooks in `services/player.hook.ts`, URL filter state in
`hooks/usePlayerFilters.ts`, and rules in `utils/player-*.ts`:

| Helper                        | Holds                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `utils/player-schema.ts`      | Zod form schema. Messages are ids translated as `players.form.errors.<id>`        |
| `utils/player-filters.ts`     | Sorts, filter groups and options, and URL parsing (unknown value means no filter) |
| `utils/player-eligibility.ts` | The Add to team checklist (fees paid, not already in the division)                |
| `utils/player-stats.ts`       | Season totals for the profile's stat cards, summed over active teams              |
| `utils/player-errors.ts`      | `getPlayerErrorMessage(err, 'create' \| 'update' \| 'addToTeam')`                 |
| `utils/player-paths.ts`       | `getPlayerPath(id)`                                                               |

## Status: built on a proposed contract

league-be doesn't serve `/players` yet. These screens follow
`plans/20261201-1836-team-players-screens/players-api-contract.md`, which is still waiting for
backend-dev's sign-off. If the contract changes, update it, `services/player.type.ts` and
`services/player.api.ts` in the same change.

## Component map

### Players list (`PlayersPage`)

| Component                      | Role                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `PlayersToolbar`               | Debounced search, filter button with active-count badge, sort, and the filter chips                      |
| `PlayerFilterChips`            | One removable chip per active filter, plus "Clear all"                                                   |
| `PlayersFilterSheet`           | Mobile sheet: edits every filter group and the sort, applied as one URL update (`setFilters`)            |
| `PlayersTable` / `PlayerCards` | Desktop table with sortable headers / mobile cards. Both share `PlayerListProps` and link to the profile |
| `PlayerCreateDrawer`           | New player form. On success it opens the new profile                                                     |

### Player profile (`PlayerPage`)

| Component              | Role                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| `PlayerTeamsSection`   | Active teams this session and past stints, each linking to the team                                 |
| `PlayerTeamLinks`      | Compact list of team links                                                                          |
| `PlayerEditDrawer`     | Edit name, skill level (with reason) and fee status                                                 |
| `AddToTeamDrawer`      | Pick a division, then a team, check eligibility and add the player to the roster                    |
| `DivisionTeamSelect`   | Team picker for one division. Mounted only after a division is chosen, so it never loads every team |
| `EligibilityChecklist` | Pass / fail / pending rows, naming the clashing team when the player is already in that division    |
| `PlayerFormFields`     | Fields shared by the Create and Edit drawers                                                        |
| `PlayerPageName`       | Player name in the breadcrumb, wired in `src/pages/router.tsx`                                      |

### Borrowed from `components/teams/`

`FeeBadge`, `PlayerAvatar`, `DivisionSelect`, `IdFilterInput`, and `TeamsTableSkeleton` (used by
the page). Changing those changes the Players screens too.

## Behaviour to know

- **Filters live in the URL** (`?q=`, `skill_level`, `is_paid`, `team_status`, `sort`, `limit`)
  through `usePlayerFilters`, so back, refresh and shared links keep them. Writes use
  `replace: true`, so typing doesn't add history entries. `hasFilters` is what tells
  "no players yet" apart from "no matches".
- **Edit sends only the fields that changed.** A save that leaves the skill level alone never
  needs `player.change_skill_level`. Without that permission the skill field is read-only.
- **Eligibility is a pre-check, not the final word.** The drawer only checks what the profile
  can prove (fees, already in the division). Roster size limits and session state are
  league-be's to enforce. Its 409 comes back through `getPlayerErrorMessage(err, 'addToTeam')`.
  A user with `player.update` can mark an unpaid player as paid from inside the drawer.
- **A non-UUID `:id` is shown as not found** without calling the API, because league-be would
  answer 400.
- **Cache:** create and update write the profile into the cache and invalidate the player lists.
  Update also invalidates the team rosters, and add to team invalidates the roster and the
  player keys.
- **No play days.** The design's "nights" strip, "Free on Tuesday" filter and same-night clash
  are left out until `divisions` has a play-day column.

## Permissions

| Action                 | Permission                  |
| ---------------------- | --------------------------- |
| New player             | `player.create`             |
| Edit player, mark paid | `player.update`             |
| Change skill level     | `player.change_skill_level` |
| Add to team            | `roster.create`             |

## Conventions

- Show errors with `getPlayerErrorMessage` or `messageFor(err)`, never `err.message`.
- Every string is an i18n key under `players.*`. Add it to `en.json` and `vi.json` together.
- Drawers use `ResponsiveDrawer`. Lists switch between table and cards with `useIsMobile`.

Background and open questions: `plans/20261201-1836-team-players-screens/plan.md`.
