# Phase 2 — Roster filter and sort (p13 pattern)

## Goal

Replace the fixed `sort: 'joined_at'` roster with the p13 pattern: search, a Sort control,
sortable table headers on desktop and a sort sheet on mobile, all stored in the URL.

## Tasks

- [x] `src/lib/roster-sort.ts`: `ROSTER_SORTS` (12 options, both directions of name, skill,
      points, played, won and join date), `parseRosterSort` (untrusted `?sort=` falls back to
      `joined_at`), `getSortDirection`, and `getNextRosterSort` for header clicks.
- [x] `src/hooks/useRosterFilters.ts`: `q` and `sort` in the URL next to `TEAM_DIVISION_PARAM`,
      with `replace: true`.
- [x] `src/components/league/SortableTableHead.tsx`: header cell with `aria-sort`, one arrow at
      a time and a grey double arrow when idle.
- [x] `RosterTable`: Player, Skill, Played, Won, Points and Joined sort from their headers.
      Fees and Win % stay plain because league-be can't sort by them.
- [x] `src/components/teams/RosterToolbar.tsx`: debounced search (`useDebouncedCallback`), plus
      a Sort `Select` on desktop and a Sort button on mobile.
- [x] `src/components/teams/RosterSortSheet.tsx`: radio list of sorts with a "Show N players"
      apply button.
- [x] `src/components/teams/RosterPlayersPanel.tsx`: the Players tab (toolbar, list, loading,
      empty, no-match and error states, footer). It was split out of `RosterSection` so the
      toolbar stays mounted while a new search or sort loads.
- [x] `q` and `sort` passed into `useRoster` in `TeamPage.tsx`.
- [x] en + vi copy (`teams.rosterSort.*`, search, sort labels, no-match state). The footer reads
      "Showing X of Y players · {sort}".

## Deviations from the first draft

- **No Fees or Skill filters.** `GET /teams-roster/{id}` accepts only `q` and `sort`, and
  filtering the loaded pages on the client would be wrong with cursor paging. Phase 2 ships
  search and sort only. The canvas's Fees / Skill filter buttons, chips and filter groups in the
  sheet wait for league-be to add `is_paid` and `skill_level` filters.
- **No shared `FilterBar` / `FilterSheet` yet.** With no filters, the roster has one caller, so
  the toolbar and sheet are team components (`RosterToolbar`, `RosterSortSheet`). Extract the
  shared parts when phase 4's Players list becomes the second caller. Only `SortableTableHead`
  is already generic, in `components/league/`.
- **Member ID sort is not offered.** league-be supports it, but there's no Member ID column to
  click, so it isn't in `ROSTER_SORTS`.
- **The Active players card shows "—" while searching.** The roster's `metadata.total` counts
  matches during a search, not the team's players.

## Implementation notes

- A first header click sorts names and join dates ascending, and counts (skill, played, won,
  points) descending. A second click flips the direction.
- The search input shows what is being typed (`typedQuery ?? query`) until the debounce writes
  it to the URL. That lets Clear search in the empty state reset the input without remounting
  it.
- `q` and `sort` are in the roster query key, so a change starts again from the first page; a
  cursor is only valid for the sort that made it.
- Known limit: with a search active, the captain name and the Edit team captain picker read
  only the matching, loaded players.

## Verify

- [x] `pnpm lint && pnpm typecheck && pnpm test` (101 tests passing).
- [ ] Sort by skill from the header, refresh, go back and forward: the sort holds, and the arrow
      and the Sort control agree.
- [ ] Search narrows the roster, and Clear search restores the full list from the first page.
- [ ] At 390 px, Sort opens the sheet, and applying it updates the list and the button label.
