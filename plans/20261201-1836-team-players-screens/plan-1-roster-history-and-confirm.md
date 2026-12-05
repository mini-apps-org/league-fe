# Phase 1 — Roster history and Confirm roster

## Goal

Add the canvas's "Roster history" view and "Confirm roster" drawer (desktop) and sheet (mobile)
to Team details, backed by league-be's `/teams-roster/{id}/history` and
`/teams-roster/{id}/confirm`.

## Tasks

- [ ] Run league-be on `feat/team-roster-feature` locally and confirm the three routes answer.
- [x] `src/types/teams.ts`: `RosterEventType`, `RosterEvent` (mirrors `RosterEventResponse`, with
      nullable `player_id`, `player_name`, `related_team_id`, `changed_by`, `changed_by_name`)
      and `RosterConfirmation` (`roster_confirmed_at`, `roster_confirmed_by`, both `string | null`).
- [x] `src/api/teamsAPI.ts`: `fetchRosterHistory(teamId, divisionId, cursor)`,
      `fetchRosterConfirmation(teamId, divisionId)`, and `confirmRoster(teamId, divisionId)`
      (`PATCH`, `division_id` as a query param).
- [x] `src/queries/teams.ts`: `rosterHistory` (infinite) and `rosterConfirmation`, both keyed
      under `TEAM_KEYS.ROSTERS` + `[teamId, 'history' | 'confirmation', divisionId]` and disabled
      while `divisionId` is empty.
- [x] `src/hooks/useTeams.ts`: `useRosterHistory`, `useRosterConfirmation`.
      `src/hooks/useTeamMutations.ts`: `useConfirmRoster`, which writes the confirmation into
      the cache and invalidates the history.
- [x] `src/components/teams/RosterHistory.tsx`: newest-first list as the **Roster history tab**,
      with infinite scroll (`ScrollableTable`), one line per event type, the other team's name
      for transfers, and "a deleted account" when `changed_by_name` is null.
- [x] `src/components/teams/ConfirmRosterDrawer.tsx`: lists the rules league-be checks (player
      count, skill-level total, fees paid), with a primary Confirm button and an inline error.
- [x] `src/components/teams/RosterConfirmationBanner.tsx`: the per-division status in the
      roster section. When not confirmed it shows a highlight banner with Confirm roster,
      disabled while the roster is empty. When confirmed it reads "Roster confirmed on {date}".
- [x] Players / Roster history tabs in `RosterSection.tsx`. A `confirmRoster` entry in the
      `TeamDrawer` union in `TeamPage.tsx`, gated on `roster.update`.
- [x] `getConfirmRosterErrorMessage` in `src/lib/team-errors.ts`, plus `formatDateTime` in
      `src/lib/format.ts`.
- [x] en + vi copy (`teams.confirmRoster.*`, `teams.history.*`, `teams.conflict.confirmRoster`).

## Deviations from the first draft

- **History is a tab, not a drawer.** The canvas (`EgTeam` / `EgTeamMobile`, view `history`)
  draws Players / History tabs on both desktop and mobile, so the drawer was dropped.
- **The confirmation status lives in the roster section, not `TeamOverview`.** A team has one
  confirmation per division, and the overview cards aren't per division. It sits above the tabs,
  next to the division picker.
- **The drawer can't list each broken rule.** league-be returns a `400001` whose broken rules are
  only in the untranslated `message` ("roster has 3 players; the division requires at least 5;
  …"), and the project rule is `messageFor(err)`, never `err.message`. The drawer shows one
  translated message that points at the rules it lists. Listing each rule needs league-be to
  return them as structured data, for example `error.details: [{ rule, actual, limit }]`.
- **No client-side pre-check of the rules.** league-be serves no endpoint with a division's
  min/max players or skill-level cap, so the drawer names the rules without numbers and leaves
  the check to the server. The only pre-check is the empty-roster case, where Confirm is
  disabled.
- **The canvas's "Captain set" check is not shown.** `ConfirmRoster` in league-be doesn't check
  the captain, so showing it would claim a rule the server doesn't enforce. The canvas also
  treats unpaid players as a warning, but league-be blocks confirm on them, and the drawer
  follows league-be.
- **No changes were needed in the existing mutations.** Keying history and confirmation under
  `['teams', 'roster', teamId]` means the add, transfer and remove mutations' existing
  invalidation already refreshes both.

## Implementation notes

- `403005` on confirm (not the team captain) uses the generic `messageFor` copy. `409001` (the
  session ended) maps to `teams.conflict.confirmRoster`.
- Transfers resolve `related_team_id` through `useTeam`, so the name comes from the team cache.
  A deleted team falls back to "another team". Adding `related_team_name` in league-be would
  save one request per transfer row.
- `GET …/confirm` returns `404001` when the team hasn't entered the division. The banner renders
  nothing then, because the roster section already shows "The team isn't in this division".
- league-be doesn't log captain changes made through `PATCH /teams/{id}`, so the canvas's
  "Captain changed" and "Team created" events don't appear in the history.

## Verify

- [x] `pnpm lint && pnpm typecheck && pnpm test` (101 tests passing).
- [ ] With league-be running: add a player, confirm the roster, then transfer a player. History
      shows TRANSFERRED_OUT, CONFIRMED and ADDED (newest first), and the banner goes back to
      "not confirmed" without a reload.
- [ ] Confirm a roster below the division minimum. The drawer shows the rules-broken message.
- [ ] At 390 px, the confirm drawer opens as a bottom sheet and the tabs fit.
