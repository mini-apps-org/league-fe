import { describe, expect, it } from 'vitest';

import type { MatchSetup, ScoreEvent } from './compute-match';
import { computeMatch } from './compute-match';

// Home races to 2, away to 3.
const SETUP: MatchSetup = {
  races: { HOME: 2, AWAY: 3 },
  skillLevels: { HOME: 3, AWAY: 5 },
};

const lagHome: ScoreEvent = { type: 'LAG_WON', side: 'HOME' };
const turnOver: ScoreEvent = { type: 'TURN_OVER' };
const nextRack: ScoreEvent = { type: 'RACK_STARTED' };
const make8: ScoreEvent = { type: 'RACK_WON', outcome: 'MAKE_8' };

// Rack 1: home breaks, away makes the 8. Rack 2 (away breaks): away makes the 8 again.
const TWO_AWAY_RACKS: ScoreEvent[] = [lagHome, turnOver, make8, nextRack, make8];

describe('RACK_EDITED', () => {
  it('switches a past rack winner and recounts the games', () => {
    const state = computeMatch(
      [...TWO_AWAY_RACKS, { type: 'RACK_EDITED', rackNo: 1, winner: 'HOME', outcome: 'MAKE_8' }],
      SETUP,
    );

    expect(state.games).toEqual({ HOME: 1, AWAY: 1 });
    expect(state.racks[0]).toMatchObject({ winner: 'HOME', outcome: 'MAKE_8' });
    expect(state.phase).toBe('BETWEEN_RACKS');
    // The rack's end visit moves to home, the new shooter.
    expect(state.racks[0]?.playerInnings).toEqual({ HOME: 1, AWAY: 0 });
  });

  it('ends the match when the edit takes a side to its race', () => {
    const homeTwice: ScoreEvent[] = [lagHome, make8, nextRack, turnOver, make8];
    const state = computeMatch(
      [...homeTwice, { type: 'RACK_EDITED', rackNo: 2, winner: 'HOME', outcome: 'MAKE_8' }],
      SETUP,
    );

    expect(state.phase).toBe('DONE');
    expect(state.winner).toBe('HOME');
    expect(state.points).not.toBeNull();
  });

  it('reopens a finished match when the edit takes the race back', () => {
    const homeWins: ScoreEvent[] = [lagHome, make8, nextRack, make8];
    const done = computeMatch(homeWins, SETUP);
    const reopened = computeMatch(
      [...homeWins, { type: 'RACK_EDITED', rackNo: 2, winner: 'AWAY', outcome: 'EARLY_8' }],
      SETUP,
    );

    expect(done.phase).toBe('DONE');
    expect(reopened).toMatchObject({ phase: 'BETWEEN_RACKS', winner: null, points: null });
    expect(reopened.games).toEqual({ HOME: 1, AWAY: 1 });
    expect(reopened.breaker).toBe('AWAY');
  });

  it('refuses a break outcome for a shooter who did not break', () => {
    const before = computeMatch(TWO_AWAY_RACKS, SETUP);
    const after = computeMatch(
      [
        ...TWO_AWAY_RACKS,
        { type: 'RACK_EDITED', rackNo: 1, winner: 'AWAY', outcome: 'BREAK_AND_RUN' },
      ],
      SETUP,
    );

    expect(after.racks).toEqual(before.racks);
  });

  it('is taken back by undo', () => {
    const before = computeMatch(TWO_AWAY_RACKS, SETUP);
    const undone = computeMatch(
      [
        ...TWO_AWAY_RACKS,
        { type: 'RACK_EDITED', rackNo: 1, winner: 'HOME', outcome: 'MAKE_8' },
        { type: 'UNDO' },
      ],
      SETUP,
    );

    expect(undone.games).toEqual(before.games);
    expect(undone.racks).toEqual(before.racks);
  });
});
