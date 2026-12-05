# Phase 3 — Players API contract

## Goal

Define the `/players` endpoints so phases 4 and 5 build against a written contract, not the
mock-era calls in `LeagueAPI`.

## Tasks

- [x] Write the contract the p12 artboards need, in league-be's style (snake_case,
      `ApiEnvelope` / `ApiPage`, cursor paging): **`players-api-contract.md`** in this folder.
  - `GET /players`: `q`, `skill_level`, `is_paid`, `team_status` (`on_team` | `free_agent`),
    `sort` (`full_name`, `member_id`, `skill_level`, `created_at`), `limit`, `cursor`. Rows carry
    `active_teams` (team and division, code and name).
  - `POST /players`: full name, optional member ID, skill level, paid flag.
  - `GET /players/{id}`: profile with `active_teams` (with per-division stats, captaincy and
    join date) and `past_stints` (closed `team_rosters` rows).
  - `PATCH /players/{id}`: partial update. A skill-level change needs
    `player.change_skill_level`, takes an optional `skill_level_reason`, and writes
    `skill_level_history`.
- [ ] Send it to backend-dev and get it signed off.
- [x] `src/types/players.ts` and `src/api/playersAPI.ts` (`fetchPlayers`, `fetchPlayer`,
      `createPlayer`, `updatePlayer`), matching the contract. `ENDPOINTS.PLAYERS` already
      existed.
- [x] No new error codes: the contract reuses `400001`, `403005`, `404001` and `409001`, with
      the operation choosing the copy (`getPlayerErrorMessage` in `src/lib/player-errors.ts`).
- [x] Old `LeagueAPI.searchPlayers`, `changeSkillLevel` and `fetchSkillLevelHistory`: kept.
      Their only callers are in `_parked/`, so deleting them would break the restore path in
      `_parked/RESTORE.md`. Move them when those screens are restored.

## Deviations from the first draft

- **The UI was built before sign-off.** As agreed on 2026-12-01, phases 4 and 5 were built on
  the proposed contract so the work isn't blocked. If backend-dev changes the contract, update
  `players-api-contract.md`, `src/types/players.ts` and `playersAPI.ts` together.
- **No play days ("nights").** `divisions` has no play-day column, so the contract has no
  `free_on` filter, no nights per team and no same-night clash. The contract's last section
  says what a schema change would add.
- **Member IDs are assigned by hand, not generated.** The schema says `players.member_id` is
  "assigned by hand; '' until then", which contradicts the canvas ("generated on save"). The
  contract follows the schema: `member_id` is optional on create and editable later.
- **`team_status` instead of `team_id`.** The canvas's Team filter reads "Any / On a team /
  Free agent", not a pick of one team, so the filter is a status.
- **No eligibility dry-run.** The client checks what the profile proves (fees, division) and
  leaves the roster rules to the add's answer.

## Implementation notes

- The join rules the canvas quotes (fees paid, one active team per division, roster within
  min–max) are enforced by league-be. The client never hard-codes the numbers.

## Verify

- [ ] backend-dev has signed off on the contract, and its routes are on a league-be branch.
- [x] `src/types/players.ts` and `playersAPI.ts` compile (`pnpm typecheck`).
- [x] No new error codes, so nothing is needed in `errors.ts`.
