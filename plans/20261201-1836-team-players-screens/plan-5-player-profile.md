# Phase 5 — Player profile

## Goal

Add `/admin/players/:id` from p12: profile, Edit player, and Add to team with its eligibility
outcomes.

## Tasks

- [x] Route `/admin/players/:id` → `src/pages/player/PlayerPage.tsx`, with an `isUUID` guard
      like `TeamPage` and a not-found state on `404001`. The breadcrumb shows the player's name
      (`PlayerPageName`).
- [x] Profile: header (name, SL, fee status, member ID, date added), four season stat cards
      (played, won, win rate, points; `getSeasonTotals` in `src/lib/player-stats.ts`), then
      `PlayerTeamsSection` with this season's teams (stats, captain badge, joined date, links to
      the team) and past teams.
- [x] `src/components/players/EditPlayerDrawer.tsx`: sends only changed fields. The skill level
      notes that a change applies from the next match, asks for a reason once it changes, and is
      locked without `player.change_skill_level`.
- [x] `src/components/players/AddToTeamDrawer.tsx`: pick a division (`DivisionSelect`, with the
      ID fallback), then a team in it (`DivisionTeamSelect`). The checklist
      (`EligibilityChecklist`, `src/lib/player-eligibility.ts`) shows:
  - can join → fees paid and not in that division: Add enabled;
  - already in this division → Add disabled, naming the team;
  - unpaid → Add disabled, with an inline "Mark as paid" when the user has `player.update`.
- [x] The add goes through `TeamsAPI.addRosterPlayer` via `useAddPlayerToTeam`, which
      invalidates that team's roster (with its confirmation and history, phase 1), the profile
      and the Players list.
- [x] Mobile: every drawer is a `ResponsiveDrawer` bottom sheet, and the stat cards drop to two
      columns.
- [x] en + vi copy under `players.detail.*`, `players.edit.*` and `players.addToTeam.*`.

## Deviations from the first draft

- **No "same night" outcome and no nights strip.** There are no play days in the schema
  (phase 3). The checklist's second check is "already on a team in this division", the rule the
  schema does enforce (`team_rosters_player_id_division_id_active_key`).
- **Member ID is editable, not read-only.** It is assigned by hand (phase 3), so Edit is where
  it gets set.
- **The team picker is a division then a team, not `TeamLookupField`.** A roster write needs the
  division too, and `TeamLookupField` only picks divisions or venues.
- **Page file is `src/pages/player/PlayerPage.tsx`**, as decided on 2026-12-01.

## Implementation notes

- Roster size, the skill-level cap and the session lock are left to league-be. The checklist
  says so, and a refusal shows `players.conflict.addToTeam` (409) or `messageFor(err)` for the
  rest.
- `AddPlayerDrawer` (Team details) and `AddToTeamDrawer` (profile) stay separate. The team side
  still takes a player ID, until Team details can use `GET /players` to search.

## Verify

- [x] `pnpm lint && pnpm typecheck && pnpm test` (101 tests passing).
- [ ] Open a paid free agent: Add to team on a team with room enables Add, the add succeeds, and
      the team's roster and history update.
- [ ] Pick a division the player already plays in: Add is disabled and names the team.
- [ ] Open an unpaid player: Add is disabled; Mark as paid flips the check and enables Add.
- [ ] An unknown, malformed or deleted ID shows Player not found.
