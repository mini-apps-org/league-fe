import type { MatchSide } from '../services/match.type';
import { getOtherSide } from './coin';
import type { MatchSetup, MatchState, PerSide, Rack } from './compute-match';
import type { RackOutcome } from './rack-outcome';
import { BREAK_OUTCOMES, isShooterWinOutcome } from './rack-outcome';
import { pointsFor } from './rules';

export interface RackEdit {
  rackNo: number;
  winner: MatchSide;
  outcome: RackOutcome;
}

// The player at the table when the rack ended: the winner made the 8, or the loser fouled on
// it.
export const getRackShooter = (winner: MatchSide, outcome: RackOutcome): MatchSide => {
  return isShooterWinOutcome(outcome) ? winner : getOtherSide(winner);
};

// BR and 8OB end a rack on the break visit, so the shooter must be the rack's breaker.
export const isValidRackEdit = (rack: Rack, winner: MatchSide, outcome: RackOutcome): boolean => {
  return !BREAK_OUTCOMES.includes(outcome) || getRackShooter(winner, outcome) === rack.breaker;
};

// The match points once a side has reached its race; null while neither has.
export const getMatchPoints = (
  games: PerSide<number>,
  setup: MatchSetup,
): PerSide<number> | null => {
  const verdict = pointsFor({
    homeGames: games.HOME,
    awayGames: games.AWAY,
    homeRace: setup.races.HOME,
    awayRace: setup.races.AWAY,
  });

  return verdict.status === 'complete'
    ? { HOME: verdict.homePoints, AWAY: verdict.awayPoints }
    : null;
};

const moveInning = (counts: PerSide<number>, from: MatchSide, to: MatchSide): PerSide<number> => {
  if (from === to) {
    return counts;
  }

  return { ...counts, [from]: counts[from] - 1, [to]: counts[to] + 1 };
};

const getMatchWinner = (games: PerSide<number>, setup: MatchSetup): MatchSide | null => {
  if (games.HOME >= setup.races.HOME) {
    return 'HOME';
  }
  if (games.AWAY >= setup.races.AWAY) {
    return 'AWAY';
  }
  return null;
};

// Rewrites a finished rack's winner and outcome, then recounts the games, the race and the
// points from the racks. The rack's end visit moves to the new shooter. A rack in play keeps
// going; between racks the last rack's winner breaks next; reaching a race ends the match, and
// an edit that takes the race back reopens it between racks.
export const editRack = (state: MatchState, setup: MatchSetup, edit: RackEdit): MatchState => {
  const rack = state.racks.find((played) => played.no === edit.rackNo);

  if (!rack || state.phase === 'PRELAG' || !isValidRackEdit(rack, edit.winner, edit.outcome)) {
    return state;
  }

  const fromShooter = getRackShooter(rack.winner, rack.outcome);
  const toShooter = getRackShooter(edit.winner, edit.outcome);
  const editedRack: Rack = {
    ...rack,
    winner: edit.winner,
    outcome: edit.outcome,
    playerInnings: moveInning(rack.playerInnings, fromShooter, toShooter),
  };
  const racks = state.racks.map((played) => (played.no === rack.no ? editedRack : played));
  const games: PerSide<number> = {
    HOME: racks.filter((played) => played.winner === 'HOME').length,
    AWAY: racks.filter((played) => played.winner === 'AWAY').length,
  };
  const winner = getMatchWinner(games, setup);
  const edited: MatchState = {
    ...state,
    racks,
    games,
    playerInnings: moveInning(state.playerInnings, fromShooter, toShooter),
  };

  if (winner) {
    return { ...edited, phase: 'DONE', winner, points: getMatchPoints(games, setup) };
  }

  if (state.phase === 'LIVE') {
    return edited;
  }

  // Between racks, or a match the edit reopens: the last rack's winner breaks next.
  const lastWinner = racks.at(-1)?.winner ?? state.breaker;

  return {
    ...edited,
    phase: 'BETWEEN_RACKS',
    breaker: lastWinner,
    shooter: lastWinner,
    winner: null,
    points: null,
  };
};
