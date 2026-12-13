## Summary

- Adds the match-night coin flip: the away captain calls heads or tails, the toss winner picks who puts up first in Match 1, and only that side is saved to league-be (`PUT /team-matches/{id}/first-put-up`). The night page then shows the server's put-up order for Matches 1–5.
- Replaces the five old match pages with `team-match*` pages on the same URLs (`/matches/:id`, `/put-up`, `/live`, `/verify`); all four are now gated on the `match.read` permission, matching league-be's guard on `/team-matches/{id}`. The night page was open to every signed-in user and put-up / live / verify were SUPER_ADMIN / CAPTAIN only. `/matches/:id/result/:order` is gone.
- Cleans up the API layer: `LeagueAPI` is dissolved (11 of its 14 methods had no caller), the member-link onboarding flow is removed because league-be has no `/me/link` or `/members/preview` route, and the `individual-matches` endpoint is renamed to `player-matches` to follow the league-be table rename.

## Diagram

```mermaid
flowchart LR
    S["Schedule<br/>FixtureCard"] --> N["/matches/:id<br/>TeamMatchPage"]
    N -- "put_up_order null" --> C["CoinFlip<br/>call → toss → choose"]
    C -- "PUT first-put-up<br/>{ first_put_up_side }" --> P["/matches/:id/put-up?order=1<br/>TeamMatchPutUpPage"]
    N -- "put_up_order set" --> O["Put-up order<br/>Match 1–5"] --> P
    C -- "409 (put-up started elsewhere)" --> N
```

## File changes

- **Coin flip** — `CoinFlip` holds the call → toss → choose flow; `TossCoin` animates the coin with the `coin-toss` / `coin-spin` / `coin-shadow` keyframes added to `src/app/styles/index.css`. `utils/coin.ts` tosses with `crypto.getRandomValues` (not `Math.random`) and decides the winner (away calls). The toss itself is never sent; reloading before Continue starts it over.
- **Team-match data** — `MatchesAPI` (`fetchTeamMatch`, `updateFirstPutUp`) and `match.hook.ts` (`matchQueries.teamMatch`, `useTeamMatch`, `useUpdateFirstPutUp`). The mutation writes the returned team match straight into the cache; a 409 toasts and refetches, so a second phone shows the order that already stands. New snake_case `TeamMatch` / `MatchSide` / `TeamMatchState` types mirror league-be's `matches` package; `utils/team-match.ts` reads the order and treats both 404001 and 400001 as "no such team match".
- **Pages and routes** — `team-match.page.tsx` (night + coin flip), `team-match-put-up.page.tsx` (who puts up first in Match `?order=N`, or a "coin not flipped" state); live and verify are still "coming soon" placeholders. `ROUTES.MATCH*` → `ROUTES.TEAM_MATCH*`, `FixtureCard` links to the new route.
- **Permission guard** — new `RequirePermission` route guard (auth module) that gates on a league-be permission code, used for the night page and put-up / live / verify. A user without `match.read` who opens a fixture from the schedule gets the locked "unauthorized" card instead of a failed request.
- **LeagueAPI removed** — the 11 dead methods, their 8 types and 3 endpoint keys are deleted; the duplicate `fetchTeamMatch` is gone. The live callers move to their own modules: `fetchTeams(divisionId)` → `TeamsAPI.fetchTeamOptions`. This also removes the `auth` ↔ `match` import cycle.
- **Member-link flow removed** — `/onboarding` page and route, `MemberPreviewCard`, `useMemberPreview` / `useLinkMember`, `needsMemberLink` and its redirect in `RequireAuth`, `utils/member-id.ts` and its tests, `User.playerId`, the `link.*` copy, and error codes 400005–400007 with their en/vi messages (league-be never allocated them).
- **Rename** — `MATCH_ENDPOINTS.INDIVIDUAL_MATCHES` (`/individual-matches`) → `PLAYER_MATCHES` (`/player-matches`), used by the admin `updateIndividualMatch` / `resetIndividualMatch` calls.
- **Copy** — `match.coin.*`, `match.night.*` and put-up "coin not flipped" keys in en and vi; the unused `result.*` keys are removed.

**Intentionally unchanged:** the URL paths of the match pages (only the route constants and components were renamed), the `IndividualMatch*` type names (old draft, to be replaced by generated types), `ERROR_CODE` values other than the three removed, and every other module's API calls.

**Known issues:**

- [ ] league-be serves neither `/individual-matches` nor `/player-matches` yet, so the admin "update / reset individual match" calls 404 (they already did before this PR).
- [ ] `RequirePermission` is a near-copy of `RequireRole` (same skeleton, locked card and outlet). Fix: extract the shared render into one guarded-outlet component.

## Testing results

- [x] `pnpm typecheck`
- [x] `pnpm lint`
- [x] `pnpm test` — 4 files, 42 tests passed (the 8 member-id tests were removed with the flow)
- [x] `pnpm build` — with `VITE_API_URL=http://localhost:9200`
- [ ] Checked in the browser at 360-430px, in VI and EN (for UI changes)

_paste screenshots of the coin flip (before / tossing / result) and the put-up page_

## Notion tickets

- _link_
