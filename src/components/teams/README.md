# components/teams

UI for the admin **Teams list** (`/admin/teams`, `pages/team/TeamsPage.tsx`) and **Team details**
(`/admin/teams/:id`, `pages/team/TeamPage.tsx`), including the team's roster.

Components here render and collect input only. HTTP lives in `src/api/teamsAPI.ts`, queries in
`src/queries/teams.ts`, hooks in `src/hooks/useTeams.ts` / `useTeamMutations.ts`, and rules
(form schemas, error copy, sort parsing) in `src/lib/team-*.ts` and `src/lib/roster-sort.ts`.

## Domain rules to know first

- **A team belongs to one division.** Every roster call (`/teams-roster/{id}`) needs
  `division_id`, and `TeamPage` takes it from `team.division_id`. Until the team loads it is
  `''`, which keeps the roster queries disabled.
- **Roster confirmation is per division.** league-be clears `roster_confirmed_at` on any add,
  remove or transfer. The roster mutations invalidate the roster key, which also refreshes the
  confirmation banner and the history.
- **Delete takes two calls.** `DeleteTeamDrawer` soft-deletes first. If "delete permanently"
  is ticked it then hard-deletes, which league-be refuses when the team has fixtures. A
  soft-deleted team returns 404, so `TeamPage` shows it as not found.
- **The Teams list is a drawer-per-action page.** Each page keeps one `drawer` state
  (a discriminated union), and only the open drawer is mounted.

## Component map

### Teams list (`TeamsPage`)

| Component                               | Role                                                                                    |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `TeamsToolbar`                          | Search, division / venue filters and sort, all kept in the URL through `useTeamFilters` |
| `TeamsTable` / `TeamCards`              | Desktop table with row selection / mobile cards. Both share `TeamRowsProps`             |
| `TeamsTableSkeleton`                    | Loading rows (the Players list uses it too)                                             |
| `BulkDeleteBar`                         | Sticky bar shown while rows are selected                                                |
| `BulkDeleteDrawer` / `BulkDeleteResult` | Confirm a bulk delete, then list the teams that failed and why                          |
| `CreateTeamDrawer` / `EditTeamDrawer`   | Team forms (react-hook-form + Zod from `lib/team-schema.ts`)                            |
| `DeleteTeamDrawer`                      | Soft delete, with optional permanent delete (see above)                                 |

### Team details (`TeamPage`)

| Component                           | Role                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `TeamOverview`                      | Header, summary cards (captain, active players, created) and Edit / Delete / Add player buttons        |
| `RosterSection`                     | Confirmation banner plus the **Players** and **History** tabs                                          |
| `RosterConfirmationBanner`          | "Confirmed on …" or "Not confirmed", with the Confirm button. Hidden when the confirmation query fails |
| `RosterPlayersPanel`                | Players tab: toolbar, table / cards, empty and no-match states, load more                              |
| `RosterToolbar` / `RosterSortSheet` | Search and sort (desktop control / mobile sheet), kept in the URL through `useRosterFilters`           |
| `RosterTable` / `RosterCards`       | Desktop table with sortable headers / mobile cards. Both share `RosterListProps`                       |
| `PlayerActionsMenu`                 | Per-player ⋮ menu: make captain, transfer, remove                                                      |
| `RosterHistory`                     | History tab: joins, leaves and transfers for this division                                             |
| `AddPlayerDrawer`                   | Add a player to the roster by player ID                                                                |
| `TransferPlayerDrawer`              | Move a player to another team in the same division                                                     |
| `RemovePlayerDrawer`                | Take a player off the roster                                                                           |
| `ConfirmRosterDrawer`               | `PATCH …/confirm`. A rule failure shows one translated message (`getConfirmRosterErrorMessage`)        |

### Small shared pieces

| Component                                              | Role                                                                                | Also used by                 |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------- | ---------------------------- |
| `FeeBadge`                                             | Paid / unpaid badge                                                                 | players list, cards, profile |
| `PlayerAvatar`                                         | Initials avatar                                                                     | players table and cards      |
| `CaptainBadge`                                         | Captain marker on a roster row                                                      |                              |
| `DivisionSelect` / `VenueSelect`                       | `LookupSelect` wrappers fed by `useDivisionOptions` / `useVenueOptions`             | `AddToTeamDrawer`            |
| `IdFilterInput`                                        | UUID text input, the fallback when a lookup list can't load                         | `AddToTeamDrawer`            |
| `TeamLookupField` / `TeamTextField` / `TeamFieldError` | Generic form fields for the team drawers. `TeamFieldError` translates Zod i18n keys |
| `TeamCodeRules`                                        | ⓘ popover that splits a team code into region (XX), venue (yy) and team (A)         |
| `TeamPageName`                                         | Team name in the breadcrumb, wired in `src/router/index.tsx`                        | router                       |

Several of these are used by `components/players/`. Check there before you rename or change
their props.

## Permissions

Pages read permissions with `useHasPermission` and pass an `undefined` callback when the user
lacks one. Components hide the button for an `undefined` callback, so they never check roles
themselves.

| Action                          | Permission                                     |
| ------------------------------- | ---------------------------------------------- |
| Create / edit / delete team     | `team.create` / `team.update` / `team.delete`  |
| Make captain                    | `team.update`                                  |
| Add player                      | `roster.create`                                |
| Transfer player, confirm roster | `roster.update` (league-be maps confirm to it) |
| Remove player                   | `roster.delete`                                |

## Conventions

- Show errors with `getTeamErrorMessage(err, action)` or `messageFor(err)`, never
  `err.message`.
- Every string is an i18n key under `teams.*`. Add it to `en.json` and `vi.json` together.
- Drawers use `ResponsiveDrawer` (a side drawer on desktop, a bottom sheet on mobile). Lists switch
  between table and cards with `useIsMobile`.
- Roster search and sort live in the URL (`?q=`, `?sort=`). `parseRosterSort` treats
  `?sort=` as untrusted and falls back to `joined_at`.

## Known gaps

- `AddPlayerDrawer` takes a player ID, not a name search (waits on `GET /players`).
- The roster has no fee or skill filter, because league-be doesn't support them yet. Filtering on
  the client would be wrong with cursor paging.
- `RosterPage` and `TeamSettingsPage` in `pages/team/` are still "coming soon" stubs.

Background and open questions: `plans/20261201-1836-team-players-screens/plan.md`.
