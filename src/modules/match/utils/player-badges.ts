import type { MatchSide } from '../services/match.type';
import type { MatchSetup, MatchState } from './compute-match';

export const isOnHill = (state: MatchState, setup: MatchSetup, side: MatchSide): boolean => {
  return state.games[side] === setup.races[side] - 1;
};

export type PlayerBadge = 'LAG' | 'BREAK' | 'HILL' | 'WINNER';

// The badges on a player's card: who won the lag, who broke the rack in play, who is one game
// from their race, and the match winner.
export const getPlayerBadges = (
  state: MatchState,
  setup: MatchSetup,
  side: MatchSide,
): PlayerBadge[] => {
  const hasStarted = state.phase !== 'PRELAG';
  const badges: PlayerBadge[] = [];

  if (hasStarted && state.lagWinner === side) {
    badges.push('LAG');
  }
  if (state.phase === 'LIVE' && state.breaker === side) {
    badges.push('BREAK');
  }
  if (hasStarted && isOnHill(state, setup, side)) {
    badges.push('HILL');
  }
  if (state.winner === side) {
    badges.push('WINNER');
  }

  return badges;
};
