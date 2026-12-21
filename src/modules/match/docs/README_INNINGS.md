# Innings: how the scorekeeper counts them

All counting is in `src/modules/match/utils/compute-match.ts`. Nothing about innings is stored.
The draft is a list of taps (`ScoreEvent[]`) and the screen is `computeMatch(events, setup)`.
Every number below is rebuilt from that list on each render, so undo, reset and reload never
need inning-specific code.

The league's rule is the Notion page
[Score keeper 8-Ball §2.1](https://app.notion.com/p/3dbd348d470b804fb855cd0ef6a68b5f#3dbd348d470b808fabe8cb83145a8454).

## Breaker and shooter

Two fields on `MatchState` say who is who. Both are a side (`HOME` or `AWAY`).

| Field     | Who it is                          | Set when                                                                         | Changes                                      |
| --------- | ---------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------- |
| `breaker` | The player who broke **this rack** | Rack 1: the lag winner (`LAG_WON`). Every later rack: the previous rack's winner | Once per rack, never during it               |
| `shooter` | The player **at the table now**    | Each rack starts with the breaker shooting                                       | Flips to the other side on every `TURN_OVER` |

So during a rack the breaker stays fixed while the shooter goes back and forth. They are the
same player at the start of every rack, and again on every visit the breaker makes after that.

`isBreakersFirstTurn` is true from the start of the rack until the first `TURN_OVER`. While it
holds, the shooter is the breaker and is still on the break visit: the only time a break and
run or an 8 on the break can be scored, and the visit that isn't a player inning unless the rack
ends on it.

Who wins a rack depends on the shooter, not the breaker: `RACK_WON` with a shooter-win outcome
(`MAKE_8`, `BREAK_AND_RUN`, `EIGHT_ON_BREAK`) gives the rack to the shooter; a loss on the 8
(`EARLY_8`, `SCRATCH_ON_8`, `WRONG_POCKET_8`) gives it to the other player. That winner becomes
the next rack's breaker and shooter.

Example, HOME wins the lag:

| Tap                     | `breaker` | `shooter` | `isBreakersFirstTurn` |
| ----------------------- | --------- | --------- | --------------------- |
| `LAG_WON HOME`          | HOME      | HOME      | true                  |
| `TURN_OVER`             | HOME      | AWAY      | false                 |
| `TURN_OVER`             | HOME      | HOME      | false                 |
| `TURN_OVER`             | HOME      | AWAY      | false                 |
| `RACK_WON MAKE_8`       | AWAY      | AWAY      | —                     |
| `RACK_STARTED` (rack 2) | AWAY      | AWAY      | true                  |

## Two kinds of inning

| Name              | Meaning                                        | Goes up when                                                                                                              |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Match inning**  | One round: both players have been to the table | The player who did **not** break turns over (`TURN_OVER`)                                                                 |
| **Player inning** | One visit by one player, after the break       | That player's visit ends: a turn over (`TURN_OVER`) or the rack ending on it (`RACK_WON`). The break visit is not counted |

The breaker always shoots first in a rack, so a round closes when the non-breaker's visit ends.

## Player innings: the rule

Counted per rack, for each player (Notion §2.1):

- **The break visit doesn't count.** The breaker breaks and shoots until a miss: they stay at 0.
- **Every later visit counts +1** when it ends, by a miss, a foul or winning the rack.
- **Break and run:** the rack ends on the break visit, so that visit counts. The breaker gets 1,
  the other player 0. The same holds for any rack that ends on the break visit (8 on the break,
  and a foul on the 8 during the break visit, where the other player wins and still has 0).

The Notion example, A breaking:

| Visit               | A   | B   |
| ------------------- | --- | --- |
| A breaks and misses | 0   | 0   |
| B misses            | 0   | 1   |
| A misses            | 1   | 1   |
| B runs out and wins | 1   | 2   |

In code, `TURN_OVER` skips the +1 when `isBreakersFirstTurn && shooter === breaker`. `RACK_WON`
always adds 1 for the shooter, because the rack ends their visit, whether or not it is the
break visit.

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

| Event            | Phase           | `rackInnings` / `matchInnings`           | `rackPlayerInnings` / `playerInnings`         |
| ---------------- | --------------- | ---------------------------------------- | --------------------------------------------- |
| `LAG_WON`        | `PRELAG`        | Rack counter set to 0                    | Rack counter set to 0                         |
| `TURN_OVER`      | `LIVE`          | +1 only if `shooter !== breaker`         | +1 for the shooter, except on the break visit |
| `RACK_WON`       | `LIVE`          | No change                                | +1 for the shooter, the break visit included  |
| `RACK_STARTED`   | `BETWEEN_RACKS` | Rack counter set to 0                    | Rack counter set to 0                         |
| `DEFENSIVE_SHOT` | `LIVE`          | No change                                | No change                                     |
| `TIMEOUT`        | `LIVE`          | No change                                | No change                                     |
| `MATCH_RESET`    | any             | All back to 0                            | All back to 0                                 |
| `UNDO`           | any             | Removes the previous event, then replays | Same                                          |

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
    H->>A: TURN_OVER · break visit → HOME 0
    Note over H,A: breaker turned over → no match inning
    A->>H: TURN_OVER · AWAY 1
    Note over H,A: non-breaker turned over → rackInnings 1
    H->>A: TURN_OVER · HOME 1
    Note over A: AWAY runs out → RACK_WON · AWAY 2
    Note over H,A: rack ends · innings 1 · HOME 1 · AWAY 2
```

## Worked examples

These are the real outputs of `computeMatch` (HOME wins the lag and breaks):

| Taps after the lag                             | Rack `innings` | HOME | AWAY |
| ---------------------------------------------- | -------------- | ---- | ---- |
| `RACK_WON BREAK_AND_RUN`                       | 0              | 1    | 0    |
| `RACK_WON EIGHT_ON_BREAK`                      | 0              | 1    | 0    |
| `TURN_OVER`, `RACK_WON MAKE_8` (AWAY runs out) | 0              | 0    | 1    |
| `TURN_OVER` ×2, `RACK_WON MAKE_8` (HOME)       | 1              | 1    | 1    |
| `TURN_OVER` ×3, `RACK_WON MAKE_8` (AWAY)       | 1              | 1    | 2    |

Across racks the match counters keep adding up. The winner of a rack breaks the next one, so
"breaker" and "non-breaker" can switch sides from rack to rack. Example: rack 1 as in row 3
(AWAY wins), then AWAY breaks, turns over, HOME turns over and AWAY wins rack 2. Rack 2 gives
HOME 1, AWAY 1, so the match is `playerInnings` `{ HOME: 1, AWAY: 2 }`, `matchInnings` 1.

## How the two kinds relate

Within one rack, the match inning count equals the **breaker's** player innings, except when
the rack ends on the break visit (break and run, 8 on the break): then the breaker has 1 and the
rack 0.

- Ends on the **breaker's** later visit: breaker innings = non-breaker innings = `innings`.
- Ends on the **non-breaker's** visit: non-breaker innings = breaker innings + 1, and
  `innings` = breaker innings.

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

league-be only checks that these are not negative. It does not check how they relate, so the
player-inning rule needs no league-be change.

## Open question

The Notion rule covers player innings only. The match inning still follows the design ("the
count goes up when the shooter who did not break turns over", plan 5), so a rack won by the
non-breaker leaves out the round it ended in: if the breaker misses and the other player runs
out, the rack shows 0 innings. If the league counts that final round, `winRack` should add 1 to
`rackInnings` and `matchInnings` when `state.shooter !== state.breaker`. Then a rack's innings
would always equal the non-breaker's innings. Confirm the rule before changing it. It also
changes `total_innings` on league-be.
