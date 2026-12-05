# Plan: Team and Players screens from the MViP League UI canvas

Source: design canvas "MViP League UI" (https://claude.ai/artifact/3k2Te58qScB1xbT4QgvR2v),
pages **TEAM screen** (p11), **Players & roster** (p12) and the **Filter & sort** pattern (p13)
where it touches those two pages.

## Goal

Bring the admin Team details and Players screens in league-fe up to the canvas. The team list
and the core of the team page (overview, roster table/cards, add / transfer / remove player,
edit, delete, divisions, team code rules) already shipped in `feat/team-feature` and
`feat/improve-team-screen`, both merged to master. What is left is the part of p11 that needs
league-be's new roster endpoints (roster history, confirm roster), the roster filter and sort
from p13, and the whole Players section (p12), which today is a "coming soon" stub at
`/admin/players`.

## Starting point

| Canvas artboard(s) | league-fe today | league-be today |
| --- | --- | --- |
| Team details · Ready / Loading / Not found / Empty, mobile variants | Built: `TeamPage`, `TeamOverview`, `RosterSection`, `RosterTable`, `RosterCards` | `GET /teams/{id}`, `GET /teams-roster/{id}` on master |
| Edit, Add player, Transfer drawers and sheets | Built: `EditTeamDrawer`, `AddPlayerDrawer`, `TransferPlayerDrawer`, `RemovePlayerDrawer` | On master |
| Loading next page / All loaded / Next page failed | Built: `useInfiniteScroll`, `LoadMoreFooter` | Cursor paging on master |
| Team code rules | Built: `TeamCodeRules` | n/a |
| **Roster history** (desktop + mobile) | Missing | `GET /teams-roster/{id}/history`, **only on local branch `feat/team-roster-feature`, not pushed** |
| **Confirm roster** (desktop + mobile) | Missing | `GET` / `PATCH /teams-roster/{id}/confirm`, same branch |
| **Team details · Filter and sort · mobile** | Roster is fixed to `sort: 'joined_at'` | `sort` and `q` supported; no fee or skill filter |
| **Players list** (Ready, Loading, Empty, Error, New player, Filtered, mobile) | `PlayersPage` stub | **No `/players` route** |
| **Player profile** (Ready, Loading, Not found, Edit, Add to team: can join / same night / unpaid) | Missing | **No `/players/{id}` route** |

## Scope

**In**
- Roster history and confirm roster on the Team details page, desktop drawer and mobile sheet.
- Roster sort and search through the p13 filter bar (desktop) and filter-and-sort sheet (mobile),
  limited to what `GET /teams-roster/{id}` accepts.
- Players list and Player profile pages, including New player, Edit player and Add to team,
  once league-be serves the endpoints in phase 3's contract.
- en and vi copy for every new string, and `ERROR_CODE` entries for any new league-be code.

**Out**
- Any change to league-be. Phase 3 writes the contract the backend has to serve. It does not
  build the backend.
- The canvas's Elastic green theme. Colours come from `src/index.css` tokens (blue `primary`,
  yellow `highlight`), as `CLAUDE.md` requires.
- Rebuilding Sessions, Session details or the Teams list onto the p13 filter pattern. Only the
  roster and the Players list use it here.
- Player-facing (non-admin) screens from p1/p5.
- Writing new tests. Run the existing suites, and add tests only if asked.

## Architecture / Design decisions

- **Follow the existing teams layering.** New HTTP goes in `src/api/teamsAPI.ts` (roster) and a
  new `src/api/playersAPI.ts`. Query factories go in `src/queries/teams.ts` / `src/queries/players.ts`,
  hooks in `src/hooks/`, and wire types in `src/types/` in snake_case as they arrive.
- **History and confirmation are per division.** Every `/teams-roster` call needs `division_id`.
  The page already keeps the active division in the URL (`TEAM_DIVISION_PARAM`), and both new
  queries key on `[teamId, divisionId]`.
- **A roster write refreshes the confirmation and the history.** league-be clears
  `roster_confirmed_at` on any add, remove or transfer. Both queries are keyed under
  `['teams', 'roster', teamId]`, which the existing add, transfer and remove mutations already
  invalidate.
- **Confirm failure shows one translated message, not each rule.** `PATCH …/confirm` returns
  `400001` with the broken rules only in the untranslated `message`, and the project rule is
  `messageFor(err)`. Listing each rule needs structured details from league-be (phase 1,
  Deviations).
- **Share the sort, not the filter UI.** The roster has search and sort only, while the Players
  list has three filter groups, so the two share no filter bar or sheet. They share
  `SortableTableHead` and the header-sort logic in `src/lib/sort.ts`.
- **The Players section is built on a proposed contract.** league-be serves no `/players`
  routes. Phase 3 wrote `players-api-contract.md`, and phases 4–5 were built on it before
  backend-dev signed off (decided 2026-12-01). Contract, `src/types/players.ts` and
  `playersAPI.ts` change together.
- **No play days anywhere.** `divisions` has no play-day column, so the canvas's nights strip,
  "Free on Tuesday" filter and same-night clash are left out rather than guessed.

## Phases

| Phase | File | What it delivers |
| --- | --- | --- |
| 1 | plan-1-roster-history-and-confirm.md | Roster history tab, confirmation banner and Confirm roster drawer, against `feat/team-roster-feature`. **Built; needs a check against league-be.** |
| 2 | plan-2-roster-filter-and-sort.md | Roster search and sort (sortable headers, Sort control, mobile sort sheet) in the URL. Fees and Skill filters wait for league-be. **Built; needs a check against league-be.** |
| 3 | plan-3-players-api-contract.md | `players-api-contract.md`, `src/types/players.ts`, `playersAPI.ts`. **Written; waiting for backend-dev sign-off.** |
| 4 | plan-4-players-list.md | `/admin/players`: table, cards, filters and chips, mobile filter sheet, New player, all states. **Built on the proposed contract; can't be clicked through until league-be serves `/players`.** |
| 5 | plan-5-player-profile.md | `/admin/players/:id`: profile, stats, teams, Edit player, Add to team with eligibility checks. **Built on the proposed contract; same blocker.** |

## Success criteria

- Every p11 artboard has a matching state in the app: open Team details on desktop and at
  390 px, and reach Roster history and Confirm roster.
- Confirming a roster that breaks rules lists each broken rule. Confirming a valid one shows
  the confirmed date, and the next add, remove or transfer clears it without a reload.
- Roster sort and search survive refresh and back navigation because they live in the URL.
- `/admin/players` and `/admin/players/:id` render every p12 state the schema supports (ready,
  loading, empty, error, not found, filtered, can join, already in the division, unpaid)
  against league-be.
- No colour outside the `src/index.css` tokens. `vi.json` matches `en.json`'s shape.
- `pnpm lint`, `pnpm typecheck` and `pnpm test` pass after each phase.

## Open questions

- **Backend branch.** `feat/team-roster-feature` in league-be is local only, with no upstream.
  Phase 1 needs it pushed and merged, or at least running locally. When will that happen?
- **Roster filters by fee and skill** (p13 note: "Roster: sort and filter by fees or skill").
  Phase 2 shipped search and sort only. Will league-be add `is_paid` and `skill_level` filters
  to `GET /teams-roster/{id}`? Filtering on the client would be wrong with cursor paging.
- **Structured confirm errors.** Can league-be return the broken rules of a failed confirm as
  data (rule, actual, limit), so the drawer can list each one in the user's language? Could it
  also serve the division's roster limits, so the drawer can show the numbers before confirming?
- **`related_team_name` on transfer events**, which would save the extra team lookup per
  transfer row in Roster history.
- **Add-player errors.** `POST /teams-roster/{id}` now also refuses with 409 for a broken roster
  rule or an ended session, but `teams.conflict.addPlayer` still says "already on a team in this
  division" for every 409.
- **Contract sign-off.** Will backend-dev build `players-api-contract.md` as written? Each
  change means updating the contract, `src/types/players.ts` and `playersAPI.ts` together.
- **Play days.** Should `divisions` get a `play_day` column? That would bring back the nights
  strip, the "Free on Tuesday" filter and the same-night clash (contract, last section).
- **Member IDs.** The schema assigns them by hand; the canvas says "generated on save" in the
  `xxYYaabb` format. Which is right? league-fe follows the schema for now.
- **Player search on Team details.** `AddPlayerDrawer` still takes a player ID. Once
  `GET /players` exists, should it search by name or member ID instead?
- **Old player API calls.** `LeagueAPI.searchPlayers`, `changeSkillLevel` and
  `fetchSkillLevelHistory` are only used by `_parked/`. Kept until those screens are restored.
