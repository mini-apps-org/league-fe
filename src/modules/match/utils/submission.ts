import type {
  MatchSide,
  SubmissionPlayerMatch,
  SubmitPlayerMatchResultInput,
  SubmittedRack,
} from '../services/match.type';
import type { MatchSetup, MatchState, PerSide, Rack } from './compute-match';
import { getMatchPoints } from './edit-rack';

// The racks as league-be stores them with a team's result.
export const getSubmittedRacks = (racks: Rack[]): SubmittedRack[] => {
  return racks.map((rack) => {
    return {
      rack_no: rack.no,
      breaker_side: rack.breaker,
      winner_side: rack.winner,
      outcome: rack.outcome,
      total_innings: rack.innings,
      home_innings: rack.playerInnings.HOME,
      away_innings: rack.playerInnings.AWAY,
      home_def_shots: rack.defensiveShots.HOME,
      away_def_shots: rack.defensiveShots.AWAY,
    };
  });
};

// A team's sent racks back as the scorekeeper's racks. A rack sent without its outcome (an
// older phone) reads as a plain 8 made.
export const getRacksFromSubmission = (submission: SubmissionPlayerMatch): Rack[] => {
  return submission.racks.map((rack) => {
    return {
      no: rack.rack_no,
      breaker: rack.breaker_side,
      winner: rack.winner_side,
      outcome: rack.outcome ?? 'MAKE_8',
      innings: rack.total_innings,
      playerInnings: { HOME: rack.home_innings, AWAY: rack.away_innings },
      defensiveShots: { HOME: rack.home_def_shots, AWAY: rack.away_def_shots },
    };
  });
};

const sumBySide = (racks: Rack[], callback: (rack: Rack) => PerSide<number>): PerSide<number> => {
  return racks.reduce(
    (total, rack) => {
      const counts = callback(rack);
      return { HOME: total.HOME + counts.HOME, AWAY: total.AWAY + counts.AWAY };
    },
    { HOME: 0, AWAY: 0 },
  );
};

const getRaceWinner = (games: PerSide<number>, setup: MatchSetup): MatchSide | null => {
  if (games.HOME >= setup.races.HOME) {
    return 'HOME';
  }
  if (games.AWAY >= setup.races.AWAY) {
    return 'AWAY';
  }
  return null;
};

// Starts a correction from the team's sent result: the lag and every rack, as if they had
// been scored on this phone. Only before the lag; the match is done, or between racks when
// the sent racks fall short of a race.
export const loadSentRacks = (
  state: MatchState,
  setup: MatchSetup,
  sent: { lagWinner: MatchSide; racks: Rack[]; timeoutsUsed?: PerSide<number> },
): MatchState => {
  const lastRack = sent.racks.at(-1);

  if (state.phase !== 'PRELAG' || !lastRack) {
    return state;
  }

  const games = sumBySide(sent.racks, (rack) => {
    return { HOME: rack.winner === 'HOME' ? 1 : 0, AWAY: rack.winner === 'AWAY' ? 1 : 0 };
  });
  const winner = getRaceWinner(games, setup);

  return {
    ...state,
    phase: winner ? 'DONE' : 'BETWEEN_RACKS',
    lagWinner: sent.lagWinner,
    breaker: lastRack.winner,
    shooter: lastRack.winner,
    isBreakersFirstTurn: true,
    racks: sent.racks,
    games,
    matchInnings: sent.racks.reduce((total, rack) => total + rack.innings, 0),
    playerInnings: sumBySide(sent.racks, (rack) => rack.playerInnings),
    defensiveShots: sumBySide(sent.racks, (rack) => rack.defensiveShots),
    timeoutsUsed: sent.timeoutsUsed ?? state.timeoutsUsed,
    winner,
    points: winner ? getMatchPoints(games, setup) : null,
  };
};

// A finished match as league-be takes it into the team's submission, less the scorekeeper's
// version, which is claimed when the scorecard is submitted.
export const getPlayerMatchResultInput = (
  state: MatchState,
): Omit<SubmitPlayerMatchResultInput, 'scorekeeper_version'> => {
  return {
    home_games: state.games.HOME,
    away_games: state.games.AWAY,
    total_innings: state.matchInnings,
    home_innings: state.playerInnings.HOME,
    away_innings: state.playerInnings.AWAY,
    home_def_shots: state.defensiveShots.HOME,
    away_def_shots: state.defensiveShots.AWAY,
    home_timeouts: state.timeoutsUsed.HOME,
    away_timeouts: state.timeoutsUsed.AWAY,
    lag_winner_side: state.lagWinner,
    racks: getSubmittedRacks(state.racks),
  };
};
