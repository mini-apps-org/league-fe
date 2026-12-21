import { describe, expect, it } from 'vitest';

import type { MatchSetup, ScoreEvent } from './compute-match';
import { computeMatch } from './compute-match';
import { canScoreBreakOutcome } from './rack-outcome';

// Home races to 2 (SL 3: two time-outs a rack), away to 3 (SL 5: one).
const SETUP: MatchSetup = {
  races: { HOME: 2, AWAY: 3 },
  skillLevels: { HOME: 3, AWAY: 5 },
};

const lagHome: ScoreEvent = { type: 'LAG_WON', side: 'HOME' };
const turnOver: ScoreEvent = { type: 'TURN_OVER' };

describe('computeMatch', () => {
  it('starts before the lag', () => {
    const state = computeMatch([], SETUP);

    expect(state.phase).toBe('PRELAG');
    expect(state.lastEvent).toBeNull();
  });

  it('gives the lag winner the first break', () => {
    const state = computeMatch([{ type: 'LAG_WON', side: 'AWAY' }], SETUP);

    expect(state).toMatchObject({
      phase: 'LIVE',
      lagWinner: 'AWAY',
      breaker: 'AWAY',
      shooter: 'AWAY',
    });
    expect(state.timeoutsLeft).toEqual({ HOME: 2, AWAY: 1 });
  });

  it('counts an inning when the player who did not break hands the table back', () => {
    const afterBreaker = computeMatch([lagHome, turnOver], SETUP);
    const afterBoth = computeMatch([lagHome, turnOver, turnOver], SETUP);

    expect(afterBreaker).toMatchObject({
      shooter: 'AWAY',
      rackInnings: 0,
      isBreakersFirstTurn: false,
    });
    expect(afterBoth).toMatchObject({ shooter: 'HOME', rackInnings: 1, matchInnings: 1 });
  });

  it('scores a break and run on the first turn with no innings', () => {
    const state = computeMatch([lagHome, { type: 'RACK_WON', outcome: 'BREAK_AND_RUN' }], SETUP);

    expect(state.phase).toBe('BETWEEN_RACKS');
    expect(state.games).toEqual({ HOME: 1, AWAY: 0 });
    expect(state.racks[0]).toMatchObject({
      no: 1,
      winner: 'HOME',
      outcome: 'BREAK_AND_RUN',
      innings: 0,
    });
  });

  it('ignores a break and run once the breaker has turned over', () => {
    const events: ScoreEvent[] = [lagHome, turnOver, turnOver];

    expect(canScoreBreakOutcome(computeMatch(events, SETUP))).toBe(false);
    expect(
      computeMatch([...events, { type: 'RACK_WON', outcome: 'BREAK_AND_RUN' }], SETUP).racks,
    ).toHaveLength(0);
  });

  it('gives an early 8 to the other player, who breaks next', () => {
    const state = computeMatch([lagHome, { type: 'RACK_WON', outcome: 'EARLY_8' }], SETUP);

    expect(state.games).toEqual({ HOME: 0, AWAY: 1 });
    expect(state.breaker).toBe('AWAY');
  });

  it('counts defensive shots per rack and per match, and spends time-outs to zero', () => {
    const state = computeMatch(
      [
        lagHome,
        { type: 'DEFENSIVE_SHOT' },
        { type: 'TIMEOUT' },
        { type: 'TIMEOUT' },
        { type: 'TIMEOUT' },
      ],
      SETUP,
    );

    expect(state.defensiveShots).toEqual({ HOME: 1, AWAY: 0 });
    expect(state.rackDefensiveShots).toEqual({ HOME: 1, AWAY: 0 });
    expect(state.timeoutsLeft.HOME).toBe(0);
  });

  it('resets the rack counters when the next rack starts', () => {
    const state = computeMatch(
      [
        lagHome,
        { type: 'DEFENSIVE_SHOT' },
        { type: 'TIMEOUT' },
        { type: 'RACK_WON', outcome: 'MAKE_8' },
        { type: 'RACK_STARTED' },
      ],
      SETUP,
    );

    expect(state).toMatchObject({ phase: 'LIVE', shooter: 'HOME', rackInnings: 0 });
    expect(state.rackDefensiveShots).toEqual({ HOME: 0, AWAY: 0 });
    expect(state.timeoutsLeft).toEqual({ HOME: 2, AWAY: 1 });
    expect(state.defensiveShots).toEqual({ HOME: 1, AWAY: 0 });
  });

  it('undoes the last tap, across a rack too', () => {
    const won: ScoreEvent[] = [lagHome, turnOver, { type: 'RACK_WON', outcome: 'MAKE_8' }];
    const undoneRack = computeMatch([...won, { type: 'UNDO' }], SETUP);
    const undoneTwice = computeMatch([...won, { type: 'UNDO' }, { type: 'UNDO' }], SETUP);

    expect(undoneRack).toMatchObject({ phase: 'LIVE', shooter: 'AWAY', racks: [] });
    expect(undoneRack.lastEvent).toEqual(turnOver);
    expect(undoneTwice).toMatchObject({ shooter: 'HOME', isBreakersFirstTurn: true });
  });

  it('starts over from the lag on a reset, and cannot undo past it', () => {
    const state = computeMatch(
      [lagHome, { type: 'RACK_WON', outcome: 'MAKE_8' }, { type: 'MATCH_RESET' }, { type: 'UNDO' }],
      SETUP,
    );

    expect(state).toMatchObject({ phase: 'PRELAG', racks: [], lastEvent: null });
  });

  it('ends at the race with the points: 2–1 when the loser reached the hill', () => {
    const state = computeMatch(
      [
        lagHome,
        { type: 'RACK_WON', outcome: 'EARLY_8' }, // away 1
        { type: 'RACK_STARTED' },
        { type: 'RACK_WON', outcome: 'MAKE_8' }, // away 2, on the hill
        { type: 'RACK_STARTED' },
        { type: 'RACK_WON', outcome: 'SCRATCH_ON_8' }, // home 1
        { type: 'RACK_STARTED' },
        { type: 'RACK_WON', outcome: 'MAKE_8' }, // home 2, wins
      ],
      SETUP,
    );

    expect(state).toMatchObject({ phase: 'DONE', winner: 'HOME' });
    expect(state.games).toEqual({ HOME: 2, AWAY: 2 });
    expect(state.points).toEqual({ HOME: 2, AWAY: 1 });
  });

  it('gives 3–0 for a shutout', () => {
    const state = computeMatch(
      [
        lagHome,
        { type: 'RACK_WON', outcome: 'MAKE_8' },
        { type: 'RACK_STARTED' },
        { type: 'RACK_WON', outcome: 'MAKE_8' },
      ],
      SETUP,
    );

    expect(state.points).toEqual({ HOME: 3, AWAY: 0 });
  });

  // Player innings per Notion "Score keeper 8-Ball" §2.1: the break visit is not counted unless
  // the rack ends on it. See src/modules/match/docs/README_INNINGS.md.
  describe('player innings', () => {
    it('counts each visit after the break, as in the Notion example', () => {
      const state = computeMatch(
        [lagHome, turnOver, turnOver, turnOver, { type: 'RACK_WON', outcome: 'MAKE_8' }],
        SETUP,
      );

      expect(state.racks[0]).toMatchObject({ innings: 1, playerInnings: { HOME: 1, AWAY: 2 } });
      expect(state.playerInnings).toEqual({ HOME: 1, AWAY: 2 });
    });

    it('gives the breaker 1 and the other player 0 for a break and run', () => {
      const state = computeMatch([lagHome, { type: 'RACK_WON', outcome: 'BREAK_AND_RUN' }], SETUP);

      expect(state.racks[0]).toMatchObject({ innings: 0, playerInnings: { HOME: 1, AWAY: 0 } });
    });

    it('gives the breaker 1 and the other player 0 for an 8 on the break', () => {
      const state = computeMatch([lagHome, { type: 'RACK_WON', outcome: 'EIGHT_ON_BREAK' }], SETUP);

      expect(state.racks[0]).toMatchObject({ innings: 0, playerInnings: { HOME: 1, AWAY: 0 } });
    });

    it('leaves the breaker at 0 when they miss and the other player runs out', () => {
      const afterBreak = computeMatch([lagHome, turnOver], SETUP);
      const state = computeMatch(
        [lagHome, turnOver, { type: 'RACK_WON', outcome: 'MAKE_8' }],
        SETUP,
      );

      expect(afterBreak.rackPlayerInnings).toEqual({ HOME: 0, AWAY: 0 });
      expect(state.racks[0]).toMatchObject({ innings: 0, playerInnings: { HOME: 0, AWAY: 1 } });
    });
  });
});
