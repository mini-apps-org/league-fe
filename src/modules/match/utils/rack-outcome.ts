import type { MatchSide } from '../services/match.type';
import { getOtherSide } from './coin';
import type { MatchSetup, MatchState } from './compute-match';

// How a rack ended. The first three are won by the player shooting; the last three are lost
// by them, so the other player wins the rack.
export type RackOutcome =
  'MAKE_8' | 'BREAK_AND_RUN' | 'EIGHT_ON_BREAK' | 'EARLY_8' | 'SCRATCH_ON_8' | 'WRONG_POCKET_8';

export const SHOOTER_WINS_OUTCOMES: RackOutcome[] = ['MAKE_8', 'BREAK_AND_RUN', 'EIGHT_ON_BREAK'];
export const SHOOTER_LOSES_OUTCOMES: RackOutcome[] = ['EARLY_8', 'SCRATCH_ON_8', 'WRONG_POCKET_8'];

// Only while the breaker's first turn is going: they cannot be scored later in a rack.
export const BREAK_OUTCOMES: RackOutcome[] = ['BREAK_AND_RUN', 'EIGHT_ON_BREAK'];

export const isShooterWinOutcome = (outcome: RackOutcome): boolean => {
  return SHOOTER_WINS_OUTCOMES.includes(outcome);
};

// BR and 8OB can only end a rack on the breaker's first turn.
export const canScoreBreakOutcome = (state: MatchState): boolean => {
  return state.isBreakersFirstTurn && state.shooter === state.breaker;
};

// Outcomes that earn a tag on the rack; a plain 8 ball made has none.
const OUTCOME_TAGS: Partial<Record<RackOutcome, string>> = {
  BREAK_AND_RUN: 'BR',
  EIGHT_ON_BREAK: '8OB',
  EARLY_8: 'E8',
  SCRATCH_ON_8: 'S8',
  WRONG_POCKET_8: '8WP',
};

export const getOutcomeTag = (outcome: RackOutcome): string | null => {
  return OUTCOME_TAGS[outcome] ?? null;
};

export interface RackPreview {
  winner: MatchSide;
  // The winner's games once this rack counts.
  games: number;
  result: 'MOVES_ON' | 'ON_HILL' | 'WINS_MATCH';
}

// What saving `outcome` for the rack in play would do, before it is saved.
export const getRackPreview = (
  state: MatchState,
  setup: MatchSetup,
  outcome: RackOutcome,
): RackPreview => {
  const winner = isShooterWinOutcome(outcome) ? state.shooter : getOtherSide(state.shooter);
  const games = state.games[winner] + 1;
  const race = setup.races[winner];

  if (games >= race) {
    return { winner, games, result: 'WINS_MATCH' };
  }
  if (games === race - 1) {
    return { winner, games, result: 'ON_HILL' };
  }
  return { winner, games, result: 'MOVES_ON' };
};
