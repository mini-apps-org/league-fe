# WIP - Innings: how the scorekeeper counts them

All counting is in `src/modules/match/utils/compute-match.ts`. Nothing about innings is stored.
The draft is a list of taps (`ScoreEvent[]`) and the screen is `computeMatch(events, setup)`.
Every number below is rebuilt from that list on each render, so undo, reset and reload never
need inning-specific code.

## Two kinds of inning

| Name              | Meaning                                        | Goes up when                                                                          |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Match inning**  | One round: both players have been to the table | The player who did **not** break turns over (`TURN_OVER`)                             |
| **Player inning** | One visit by one player                        | That player turns over (`TURN_OVER`) **or** the rack ends on their visit (`RACK_WON`) |

The breaker always shoots first in a rack, so a round closes when the non-breaker's visit ends.

## The counters on `MatchState`

| Field               | Kind          | Scope       | Reset by                          |
| ------------------- | ------------- | ----------- | --------------------------------- |
| `rackInnings`       | Match inning  | Rack        | `startRack` (lag, `RACK_STARTED`) |
| `matchInnings`      | Match inning  | Whole match | `MATCH_RESET` only                |
| `rackPlayerInnings` | Player inning | Rack        | `startRack`                       |
| `playerInnings`     | Player inning | Whole match | `MATCH_RESET` only                |

When a rack is won, `winRack` copies the rack counters into the `Rack` it appends to `racks`:
`rack.innings` ← `rackInnings`, `rack.playerInnings` ← `rackPlayerInnings` (after adding the
shooter's final visit).

## What each event does

| Event            | Phase           | `rackInnings` / `matchInnings`           | `rackPlayerInnings` / `playerInnings` |
| ---------------- | --------------- | ---------------------------------------- | ------------------------------------- |
| `LAG_WON`        | `PRELAG`        | Rack counter set to 0                    | Rack counter set to 0                 |
| `TURN_OVER`      | `LIVE`          | +1 only if `shooter !== breaker`         | +1 for the shooter                    |
| `RACK_WON`       | `LIVE`          | No change                                | +1 for the shooter                    |
| `RACK_STARTED`   | `BETWEEN_RACKS` | Rack counter set to 0                    | Rack counter set to 0                 |
| `DEFENSIVE_SHOT` | `LIVE`          | No change                                | No change                             |
| `TIMEOUT`        | `LIVE`          | No change                                | No change                             |
| `MATCH_RESET`    | any             | All back to 0                            | All back to 0                         |
| `UNDO`           | any             | Removes the previous event, then replays | Same                                  |

An event in the wrong phase is ignored. So a `TURN_OVER` between racks counts nothing.

A defensive shot does not end the visit. The scorekeeper taps **Defensive shot** and then
**Turn over**, and only the turn over moves the inning counts.

## One rack, tap by tap

HOME breaks. Each `TURN_OVER` passes the table across.

```mermaid
sequenceDiagram
    participant H as HOME (breaker)
    participant A as AWAY
    Note over H,A: rack starts · rackInnings 0
    H->>A: TURN_OVER · HOME visits 1
    Note over H,A: breaker turned over → no match inning
    A->>H: TURN_OVER · AWAY visits 1
    Note over H,A: non-breaker turned over → rackInnings 1
    H->>A: TURN_OVER · HOME visits 2
    Note over A: AWAY runs out → RACK_WON · AWAY visits 2
    Note over H,A: rack ends · innings 1 · HOME 2 · AWAY 2
```

## Worked examples

These are the real outputs of `computeMatch` (HOME wins the lag and breaks):

| Taps after the lag                             | Rack `innings` | HOME visits | AWAY visits |
| ---------------------------------------------- | -------------- | ----------- | ----------- |
| `RACK_WON BREAK_AND_RUN`                       | 0              | 1           | 0           |
| `TURN_OVER`, `RACK_WON MAKE_8` (AWAY runs out) | 0              | 1           | 1           |
| `TURN_OVER` ×2, `RACK_WON MAKE_8` (HOME)       | 1              | 2           | 1           |
| `TURN_OVER` ×3, `RACK_WON MAKE_8` (AWAY)       | 1              | 2           | 2           |

Across racks the match counters keep adding up. The winner of a rack breaks the next one, so
"breaker" and "non-breaker" can switch sides from rack to rack. Example: rack 1 as in row 2
(AWAY wins), then AWAY breaks and runs rack 2. The result is `matchInnings` 0,
`playerInnings` `{ HOME: 1, AWAY: 2 }`.

## How the two kinds relate

Each rack starts with the breaker, and visits alternate. So for one rack:

- Ends on the **breaker's** visit: breaker visits = non-breaker visits + 1, and
  `innings` = non-breaker visits.
- Ends on the **non-breaker's** visit: breaker visits = non-breaker visits, and
  `innings` = non-breaker visits − 1. The rack ended that last visit, but `RACK_WON` does not
  add a match inning.

Two checks always hold:

- `matchInnings` = sum of `racks[].innings` + the live `rackInnings`.
- `playerInnings[side]` = sum of `racks[].playerInnings[side]` + the live
  `rackPlayerInnings[side]`.

Do **not** expect `total_innings` to equal `home_innings + away_innings` or the larger of the
two. They count different things.

## Where the numbers go

| Where                         | Shows                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `ScoreLiveControls`           | `rackInnings` "this rack" · `matchInnings` "in match"                               |
| `ScorePlayerCards`            | `playerInnings[side]` on each player's card                                         |
| `ScoreRacks`                  | Each rack's `innings`, and `matchInnings` in the header                             |
| `ScoreDone`                   | `matchInnings`                                                                      |
| Submit (`useLiveScorekeeper`) | `total_innings` ← `matchInnings`, `home_innings` / `away_innings` ← `playerInnings` |

league-be only checks that these are not negative. It does not check how they relate.

## Open question

The match-inning rule follows the design ("the count goes up when the shooter who did not
break turns over", plan 5). Because a rack won never adds a match inning, a rack won by the
non-breaker leaves out the round it ended in. If the breaker misses and the other player runs
out, both players had a visit but the rack shows 0 innings. If the league's rule counts that
final round, `winRack` should add 1 to `rackInnings` and `matchInnings` when
`state.shooter !== state.breaker`. Then a rack's innings would always equal the non-breaker's
visits. Confirm the rule before changing it. It also changes `total_innings` on league-be.
