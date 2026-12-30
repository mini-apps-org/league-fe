# Put-up workflow

How a team night goes from the coin flip to five scored player matches: one match at a time,
put up on one phone, scored by each team on its own phone. The backend side is league-be's
`internal/matches/README.md`; this document is the phone's view of it.

## Contents

1. [The loop](#1-the-loop)
2. [Screens and routes](#2-screens-and-routes)
3. [Coin flip: who puts up first](#3-coin-flip-who-puts-up-first)
4. [Put-up: one phone, one lock](#4-put-up-one-phone-one-lock)
5. [Who can be put up](#5-who-can-be-put-up)
6. [Scoring and saving the result](#6-scoring-and-saving-the-result)
7. [The gate: put up in order](#7-the-gate-put-up-in-order)
8. [Endpoints](#8-endpoints)
9. [Where the code lives](#9-where-the-code-lives)
10. [When something goes wrong](#10-when-something-goes-wrong)

## 1. The loop

A night has five player matches, put up in order. Each team scores every match on its own phone
and never waits for the other team's result. The results stay on the phone until the end: once
all five matches are entered, a player on the team submits the scorecard, which sends the five
results and then the scorecard. The two teams meet only there.

```mermaid
flowchart LR
    coin["Coin flip<br/>who puts up first"] --> putup
    putup["Put up Match N<br/>one phone, both players"] -- Confirm --> score
    score["Score Match N<br/>each team on its own phone"] -- "race reached:<br/>saved on the phone" --> next
    next{"N < 5?"} -- yes --> putup
    next -- "no" --> night["Night page<br/>a player submits the scorecard"]
```

Who puts up first alternates: the coin flip decides Match 1, then Matches 2 to 5 switch sides
(`put_up_order`, e.g. `HOME, AWAY, HOME, AWAY, HOME`).

## 2. Screens and routes

| Route                         | Page                                    | Shows                                                                           |
| ----------------------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| `/matches/:id`                | `TeamMatchPage`                         | The night; the coin flip until the first put-up is saved, then the put-up order |
| `/matches/:id/put-up?order=N` | `TeamMatchPutUpPage` → `PutUpStage`     | The put-up of Match N, or why it has to wait                                    |
| `/matches/:id/live/:order`    | `TeamMatchLivePage` → `LiveScorekeeper` | One team scoring Match N rack by rack                                           |

All three sit under `RequirePermission required="match.read"`; the API decides who may write.

## 3. Coin flip: who puts up first

The coin is flipped on the phone and never sent. Only the outcome is saved.

```mermaid
sequenceDiagram
    autonumber
    participant P as Phone
    participant API as league-be
    P->>P: away calls Heads / Tails, flip
    P->>P: toss winner picks who puts up first
    P->>API: PUT /team-matches/{id}/first-put-up {first_put_up_side}
    alt first save
        API-->>P: 200, put_up_order, status IN_PROGRESS
        P->>P: go to put-up for Match 1
    else already saved on another phone
        API-->>P: 409
        P->>P: refetch the night, show the order that stands
    end
```

## 4. Put-up: one phone, one lock

One person puts up both players of a match on one phone. While they do, every other phone
shows the put-up as locked. The lock is a 60-second lease on the team match that the phone
renews every 20 seconds.

### What each phone shows

`PutUpStage` picks one state from the polled night (`GET /team-matches/{id}` every 2 s):

```mermaid
stateDiagram-v2
    direction TB
    [*] --> Check
    Check --> PutUp: Match N is put up
    Check --> EarlierFirst: an earlier match is not put up
    Check --> Picking: this phone holds the lock
    Check --> Locked: another phone holds the lock
    Check --> Start: nobody holds it
    Start --> Picking: Start put-up (claim)
    Locked --> Check: lock released or run out
    Picking --> Start: Cancel put-up (release)
    Picking --> Scoring: Confirm put-up
    PutUp --> Scoring: Score Match N
    Scoring --> [*]
```

| State         | This phone shows                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Put up        | The pairing (players, skill levels, races), **Score Match N** while this phone's team has not sent it, **Put up Match N + 1** |
| Earlier first | "Put up Match k first", with a link                                                                                           |
| Picking       | The two-step pick (below)                                                                                                     |
| Locked        | "{name} is putting up"                                                                                                        |
| Start         | **Start put-up**                                                                                                              |

### The two-step pick

1. **Step 1 of 2 · {first side} puts up**: the first side's roster. Pick one, then
   **Next: {other team}**.
2. **Step 2 of 2 · {other side} answers**: the first pick in a strip with **Change**, the other
   side's roster, and a race preview ("Race 2–5"). Pick one, then **Confirm put-up**.

**Cancel put-up** releases the lock at either step.

### Two phones over time

```mermaid
sequenceDiagram
    autonumber
    participant A as Phone A (putting up)
    participant API as league-be
    participant B as Phone B (any other)
    loop every 2 s
        B->>API: GET /team-matches/{id}
    end
    A->>API: PUT /team-matches/{id}/put-up-lock
    API-->>A: 200, locked by A until now + 60 s
    B->>API: GET /team-matches/{id}
    API-->>B: put_up_locked_by_name = A
    Note over B: "A is putting up"
    loop every 20 s while picking
        A->>API: PUT /team-matches/{id}/put-up-lock
    end
    A->>API: GET …/put-up-candidates?team_id={first side}
    A->>API: GET …/put-up-candidates?team_id={other side}
    A->>API: PUT …/player-matches/N/put-up {home_player_id, away_player_id}
    Note over API: lock the night row, check the lock, the order,<br/>both picks; insert the player match; release the lock
    API-->>A: 200, player match IN_PROGRESS
    A->>A: go to /matches/:id/live/N
    B->>API: GET /team-matches/{id}
    API-->>B: unlocked, Match N in player_matches
    Note over B: the pairing and Score Match N
```

### The lock in detail

| Event                       | What happens                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Start put-up                | `PUT …/put-up-lock` claims it for 60 s. If another phone won the race: 409, refetch, show who holds it                          |
| Picking                     | `usePutUpLockRenewal` renews it every 20 s                                                                                      |
| Cancel, or leaving the page | `PUT …/put-up-lock/release`. Deferred one tick, so React StrictMode's dev remount does not drop it                              |
| Confirm                     | league-be releases it in the same transaction; the phone clears it from the cache at once, so the renewal cannot claim it again |
| Phone closed mid-pick       | Nobody releases it; it runs out after 60 s and the night reads it as free                                                       |

Release is a `PUT`, not a `DELETE`: the permission middleware maps `DELETE` to `match.delete`,
which players do not hold.

## 5. Who can be put up

`GET …/put-up-candidates?team_id=` returns one team's active roster. Each player carries
`played_match_orders`, the matches tonight they were already put up for.

| Player                   | Team short of players?          | In the list                                           | On Confirm              |
| ------------------------ | ------------------------------- | ----------------------------------------------------- | ----------------------- |
| Has not played tonight   | —                               | Enabled                                               | Allowed, within the cap |
| Played already           | No: a fresh player can still go | Disabled, "Played Match 1" chip                       | 409                     |
| Played already           | Yes: no fresh player fits       | Enabled (plays twice), "No fresh players left" notice | Allowed, within the cap |
| Over the skill level cap | Either                          | Enabled (the list does not know the cap)              | 409                     |

- A player is **fresh** when `played_match_orders` is empty.
- `is_short_of_players` is true when no fresh player can be put up within the cap.
- The cap is the division's `skill_level_cap` (23 by default): the skill levels a team puts up
  in one night add up to at most the cap. A player who plays twice counts twice.
- The phone disables played players (`isPutUpPlayable`); league-be checks both rules again on
  Confirm, so two phones can never get around them.

## 6. Scoring and saving the result

After Confirm, the putting-up phone opens `/matches/:id/live/N`; other phones get there with
**Score Match N**. Each team scores the same match on its own phone, for its own team
(`viewer_side`).

```mermaid
stateDiagram-v2
    direction LR
    [*] --> PRELAG
    PRELAG --> LIVE: lag winner chosen
    LIVE --> LIVE: turn over, defensive shot, time-out
    LIVE --> BETWEEN_RACKS: rack won, race not reached
    BETWEEN_RACKS --> LIVE: start next rack
    LIVE --> DONE: rack won, race reached
    DONE --> DONE: fix a rack
    DONE --> [*]: saved on the phone, entered on the night
```

- Every tap is an event (`LAG_WON`, `TURN_OVER`, `DEFENSIVE_SHOT`, `TIMEOUT`, `RACK_WON`,
  `RACK_STARTED`, `UNDO`, `MATCH_RESET`) appended to the team's draft in IndexedDB
  (`scorekeeper:v2:{teamMatchId}:{teamId}:{order}:{playerMatchId}`) before the screen shows it. A reload or a
  lost connection loses nothing. Opening the scorekeeper deletes this team match's drafts whose
  player match was reset, and its old `scorekeeper:v1:…` drafts.
- The screen is `computeMatch(events, setup)`: games, innings, defensive shots, time-outs,
  racks, winner and points.
- There is no Confirm and no send. The tap that reaches the race is saved to the draft like any
  other; the done panel says it is saved on this phone and offers **Put up Match N + 1** (the
  night page after Match 5). Undo and rack edits change the draft only.
- The night page reads this phone's drafts (`readLocalMatchResults`): a match whose draft
  reaches the race is **Entered**, with its points. A match scored on another phone has no draft
  here, so it stays Live on this one; submit from the phone that scored all five (a take-over
  hands the draft over).
- Once all five are entered, **Review and submit scorecard** opens a confirm drawer. Submit
  sends each finished match to `PUT …/submission/player-matches/N` (claiming the scorekeeper
  first, which keeps this phone's version), then `PUT …/submission`. A failure stops there and
  shows in the drawer; submitting again overwrites what already went in.
- Points: 3–0 on a shutout, 2–1 when the loser reached the hill (race − 1), 2–0 otherwise.
  league-be computes them again from the totals.
- Submitting again replaces the team's version until the other team submits.

## 7. The gate: put up in order

Match N + 1 can be put up once Match N is put up. Results play no part: each team scores Match
N on its own phone, at its own pace, and neither team waits for the other's result. The two
versions are compared only when both teams have submitted their scorecards, after all five
matches.

The phone shows the gate with `getPutUpWait`. league-be holds the same rule: Confirm of Match
N + 1 before Match N is put up is 409.

## 8. Endpoints

`…` is short for `/team-matches/{id}`.

| Method and path                               | Used by                                 | Does                                                                                                     |
| --------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `GET …`                                       | Every page, polled on put-up            | The night, `put_up_order`, the lock, `player_matches` with submitted flags, `viewer_side`                |
| `PUT …/first-put-up`                          | Coin flip                               | Saves who puts up first in Match 1                                                                       |
| `GET …/put-up-candidates?team_id=`            | Two-step pick                           | One team's roster with `played_match_orders`, `is_short_of_players`                                      |
| `PUT …/put-up-lock`                           | Start put-up, renewal                   | Claims or renews the 60 s lock                                                                           |
| `PUT …/put-up-lock/release`                   | Cancel, leaving the page                | Releases the caller's lock                                                                               |
| `PUT …/player-matches/{order}/put-up`         | Confirm put-up                          | Creates the player match with both players, races; releases the lock                                     |
| `PUT …/submission/player-matches/{order}`     | Submit scorecard, once per match        | The team's result into its submission                                                                    |
| `GET …/submission/player-matches/{order}`     | Reopening a sent match                  | The team's sent version with lag and racks, to correct it from where it was sent                         |
| `PUT …/player-matches/{order}/reset`          | Reset match (typed RESET)               | Takes the match back to put-up before any result is sent                                                 |
| `PUT …/player-matches/{order}/forfeit`        | Record forfeit                          | Logs the match for the other side's pick, 2–0 points, both submissions                                   |
| `PUT …/player-matches/{order}/replay-request` | Yes, {name} plays / No, {name} declines | Records whether a player who already played agrees to play this match too, upserted per player and match |

A team short of players picks a player who already played only after the put-up phone records
their agreement in the replay drawer, and records a forfeit once every replay player who fits
under the cap has declined (`PutUpFlow`, `ReplayPlayerDrawer`). Each 409 has its own code
(409007–409015) and copy in `apiError.*`.

## 9. Where the code lives

| Concern              | File                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| Types, API, hooks    | `src/modules/match/services/match.{type,api,hook}.ts`                                      |
| Put-up state machine | `src/modules/match/components/PutUpStage.tsx`                                              |
| Two-step pick        | `src/modules/match/components/PutUpFlow.tsx`, `PutUpPlayerList.tsx`                        |
| Lock renewal         | `src/modules/match/hooks/usePutUpLockRenewal.ts`                                           |
| Gate and helpers     | `src/modules/match/utils/team-match.ts` (`getPutUpWait`, `isPutUpPlayable`)                |
| Paths                | `src/modules/match/utils/match-paths.ts`                                                   |
| Scorekeeper          | `src/modules/match/components/LiveScorekeeper.tsx` and the `Score*` / `*Drawer` components |
| Scoring engine       | `src/modules/match/utils/compute-match.ts` (tests beside it)                               |
| Draft on the phone   | `src/modules/match/utils/draft-store.ts`, `hooks/useScoreDraft.ts`                         |

## 10. When something goes wrong

Every failed write shows a toast with `messageFor(err)`; see the conflicts below.

| Situation                               | What the phone does                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| Two phones press Start put-up           | One holds the lock; the other gets 409, refetches, shows "{name} is putting up" |
| The lock ran out mid-pick               | Confirm gets 409; the night refetches and shows the current state               |
| Two phones confirm the same match       | One stands; the other gets 409 and shows the saved pairing                      |
| A pick breaks the cap or already played | 409 on Confirm; both lists refetch                                              |
| Next match before both results          | Put-up shows the wait; a forced Confirm is 409                                  |
| The team's submission is locked         | The submit gets 409; the drafts stay on the phone                               |
| A tap cannot be written to IndexedDB    | A toast; the tap is not shown, so nothing on screen is unsaved                  |

Every 409 from league-be is code `409001` today, so the toast says the generic conflict copy
(`apiError.409001`), not the server's specific message. Distinct codes are an open question in
the plan.
