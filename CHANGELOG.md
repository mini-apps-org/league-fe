## [TBD](https://github.com/mini-apps-org/league-fe/releases/tag/TBD) - 2027-01-XX

- [#31](https://github.com/mini-apps-org/league-fe/pull/31)
  - feat(schedule): view a division's season by week or by team at `/admin/sessions/:sessionId/schedule`, with its issues; needs the schedule endpoints from league-be #24
  - feat(schedule): set session holidays, then generate, regenerate, discard or publish a draft season
  - feat(schedule): add, edit and delete matches, with clash checks, a free team to pick, and a reason for rule breaks once published
  - feat(schedule): show the schedule errors league-be sends, `409016` to `409024`
  - feat(session): open the schedule from the sessions list, session page and division page; the session page shows its name and dates
  - feat(header): breadcrumbs support a parent page; on phones, deeper pages show only the parent and the current page, and a page with a parent, such as the schedule, gets a back button instead
  - style(schedule): match the Schedule artboards: view switch, past weeks, team grid codes, publish dialog, empty state and phone layout
  - refactor(shared): move `ServerErrorAlert` from the session module to `src/shared/components/`

## [0.8.0](https://github.com/mini-apps-org/league-fe/releases/tag/0.8.0) - 2027-01-01

- feat(match): update logic count innings
- docs: move domain docs into module docs folders

- [#30](https://github.com/mini-apps-org/league-fe/pull/30)
  - chore(github): update the PR template
  - docs(design-system): drop the removed colour aliases and the sonner TODO
  - docs(design-system): document the token files, theme runtime and usage
  - feat(styleguide): add the `make ui` style guide
  - refactor(design-system): move call sites to semantic colours and type roles
  - feat(design-system): add the theme runtime `useDesignSystem()` over `next-themes`
  - feat(design-system): split the tokens into `scales`, `contract`, `typography` and `layout` files

- [#29](https://github.com/mini-apps-org/league-fe/pull/29)
  - feat(match): the team match page shows a play-day scoreboard with a card per match: `players`, `status`, `points` and `innings`
  - feat(match): submit the five results saved on the phone as the team's scorecard, then see the final result with a per-match breakdown
  - feat(match): the live controls show how long the player has been at the table this turn
  - fix(match): the first tap on a sent-result correction no longer drops the prefilled result
  - chore(match): hide the rack edit for now

- [#28](https://github.com/mini-apps-org/league-fe/pull/28)
  - feat(match): put-up enforces the team's skill level cap and marks players who would go over it
  - feat(match): put up a player a second time as a replay player, once they agree
  - feat(match): record a forfeit when a team can't field a player, and credit the win to the other side
  - feat(match): reset a match after the wrong player was put up; it goes back to put-up and the other team sees a notice
  - feat(match): edit a scored rack, and correct a result already sent
  - feat(match): show the 409 errors league-be sends for put-up locks, the SL cap, replays, forfeits and locked results
  - fix(match): opening the scorekeeper deletes score drafts left by reset matches, and players off the roster no longer poll
  - docs(i18n): call a night a "team match" and its day a "play day"

- [#27](https://github.com/mini-apps-org/league-fe/pull/27)
  - feat(match): rework the night and scoring screen headers; the scoring screen shows both team names above the player cards
  - feat(match): count innings per player and send `home_innings` / `away_innings` with the result; `innings` becomes `total_innings`
  - refactor(match): rename `PlayerMatch` fields to match league-be, e.g. `first_put_up` to `first_put_up_side` and `home_team_submitted` to `is_home_result_submitted`
  - refactor(match): remove the old draft types, components and admin team-match code

- [#25](https://github.com/mini-apps-org/league-fe/pull/25)
  - feat(match): take over scoring from a teammate's phone; the request is auto-granted after 20 s with no answer
  - docs(match): document how a take-over survives a reload, in `README_TAKEOVER.md`
  - refactor(match): check null and undefined with `!`

- [#24](https://github.com/mini-apps-org/league-fe/pull/24)
  - feat(match): put up both players of a match on one phone, while other phones see the put-up as locked
  - feat(match): live scorekeeper at `/matches/:id/live/:order`, where each team scores its match rack by rack on its own phone
  - feat(match): scorekeeper records who won the lag, undoes the last rack or the lag, and resets the match
  - feat(match): score drafts are saved on the device, so a reload does not lose the racks scored so far
  - feat(store): add `IndexedDBStorage` and `LocalStorage`, async key-value stores; `IndexedDBStorage` takes a database and a store name
  - style(toast): centre toasts and colour them by type
  - refactor(match): rename `getTeamName` to `getTeamNameBySide`
  - docs(match): document the put-up workflow in `src/docs/README_PUT_UP.md`

- [#23](https://github.com/mini-apps-org/league-fe/pull/23)
  - feat: set up the harness: `scripts/init.sh`, `scripts/check-features.sh`, `README_HARNESS_PROCESS.md` and the auth model doc

## [0.7.0](https://github.com/mini-apps-org/league-fe/releases/tag/0.7.0) - 2026-12-13

- [#PR19](https://github.com/mini-apps-org/league-fe/pull/19)
  - refactor: remove the unbacked member link flow
  - refactor(match): rename `individual-matches` endpoint to `player-matches`
  - refactor: dissolve `LeagueAPI` into `AuthAPI` and `TeamsAPI`
  - feat(match): coin flip and `team-match` pages

## [0.6.0](https://github.com/mini-apps-org/league-fe/releases/tag/0.6.0) - 2026-12-07

- [#PR18](https://github.com/mini-apps-org/league-fe/pull/168
  - fix(ui): unique keys in the session table skeleton
  - feat(division): add division list, form drawers and details page in the module layout
  - refactor: entity-first names for the crud drawers
  - chore: remove plans folder, keep it in local machine

- [#PR17](https://github.com/mini-apps-org/league-fe/pull/17)
  - refactor(src): convert export function declarations to const arrow functions
  - refactor(src): feature-based module structure, async handlers, drop _parked

## [0.5.0](https://github.com/mini-apps-org/league-fe/releases/tag/0.5.0) - 2026-12-05

- [#PR16](https://github.com/mini-apps-org/league-fe/pull/16)
  - feat(players): rename `season` into `session`
  - fix(players): handle `players` with no `team`
  - docs(players): `team` & `players` screens plan
  - feat(players): add `players` list and profile
  - feat(team-roster): add team roster history, confirm, search and sort
  - refactor(teams): team owns one `division`, pages moved to pages/team
  
# 2026-12-02

- fix(component): select list opens below its trigger
- refactor(team): transfer no longer takes a division id
- feat(team): ad edit button for the teams table

## Unreleased

- [#PR11](https://github.com/mini-apps-org/league-fe/pull/11)
  - feat(sessions): `/admin/sessions` uses league-be's `/api/v1/sessions`. Session types in `src/types/sessions.ts` are snake_case, as league-be sends them, like the teams module, so there is no mapping layer
  - feat(sessions): the sessions table is paged, with a rows-per-page select (10, 20 or 50; 10 by default), previous and next buttons and a “Showing 11–20 of 34” range, following league-be's cursor paging of `GET /sessions`. Changing a filter, the sort or the page size, or deleting a session, returns to the first page. The stats, nav badge and duplicate-name check still load every page, at 200 per request
  - fix(sessions): deleting a session is now a soft delete in league-be. The drawer says its divisions, teams and results are kept, warns when it is the active session, and no longer asks you to type the name
  - chore(dev): the MSW dev worker no longer serves sessions; it serves only the Teams pickers' division and venue lists until league-be does. MSW's session handlers for Vitest now answer in league-be's shape
  - test(sessions): cover the page request and the request bodies and params the admin client sends

## [0.4.0](https://github.com/mini-apps-org/league-fe/releases/tag/0.4.0) - 2026-11-28
- [#PR13](https://github.com/mini-apps-org/league-fe/pull/13)
  - feat(team): pick divisions and venues from a select instead of pasting their IDs
  - feat(team): fall back to the ID input until league-be lists divisions and venues
  - refactor: rename the `…Ref` types to `…Option`, `DivisionSummary` and `RosterEntryKey`
  - test: cover `LookupSelect` and the division and venue grouping

## [0.3.0](https://github.com/mini-apps-org/league-fe/releases/tag/0.3.0) - 2026-11-28

- [#PR12](https://github.com/mini-apps-org/league-fe/pull/12)
  - feat(team): add the Teams list at `/admin/teams` with search, filters and sort
  - feat(team): add the team page at `/admin/teams/:id` for divisions, roster and captain
  - feat(team): create, delete and bulk-delete teams
  - feat(team): load more teams and players as you scroll, and select all on mobile
  - fix(nav): show the breadcrumb trail on admin pages, with the team's name on team pages
  - fix(api): match `ApiEnvelope` to league-be's response
  - style(ui): show team codes and IDs in the app font

# 2026-11-24

- feat(sessions): add `/admin/sessions` for super admins: list sessions with stats, search, type/year/status filters, filter chips and sortable columns, all kept in the URL
- feat(sessions): create, edit and delete sessions in a side sheet (bottom sheet on mobile), with react-hook-form and Zod validation, duplicate-name checks and type-the-name delete confirmation
- feat(sessions): add the session admin API client, query factories and mutation hooks for sessions, weeks, team matches and individual matches
- feat(nav): add breadcrumbs, a session count and a user footer to the admin shell, a no-access card, and a `/dashboard` placeholder
- feat(ui): adopt the Sessions Redesign theme (teal and yellow palette, Be Vietnam Pro, 8px radius) on stock shadcn primitives with 36px controls
- chore(dev): serve the session routes from an MSW mock in `pnpm dev` (`src/test/mocks/data/sessions.json`) until league-be ships them; sign-in and `/me` stay real. `VITE_API_MOCKS=false` turns it off
- chore(dev): remove the component gallery page and its route
- refactor: move the race chart and points rules from `_parked/` to `src/lib/rules.ts`
- docs: add the session CRUD plan with the proposed API contract, and the Sessions Redesign plan

# 2026-11-17
- feat(ui): implement the clean blue theme and component variants

# 2026-11-08

- feat(auth): read the CSRF token from `__Secure-csrf` instead of `__Host-csrf`
- feat(ui): rename the app to "Billiard League" in the title, manifest and copy
- feat(ui): catch render and route failures with an error page that offers a reload
- build: require `VITE_API_URL` for a production build instead of silently falling back to localhost
- build: pin Node 24 via `.nvmrc` and `engines`, and add security and cache headers on Vercel
- chore: add husky hooks — lint-staged and typecheck on commit, commitlint on the message, tests on push
- test: cover the auth gate and onboarding with MSW and Testing Library
- docs: add a README with setup, environment and deployment steps
- refactor: move to the `react-router` package, named page exports and `queryOptions` factories in `src/queries`

# 2026-11-07

- chore: GitHub Actions CI and a tag-triggered Vercel production deploy
- docs: MVP and login plans, UI spec and project code-style rules
- feat(auth): Google sign-in, session gate and member-id linking
- feat(ui): shadcn component primitives and a shared icon barrel
- chore: scaffold Vite + React 19 + TypeScript with Tailwind, ESLint and Vitest
