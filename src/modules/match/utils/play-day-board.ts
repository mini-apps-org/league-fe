import type {
  MatchSide,
  PlayerMatch,
  PlayerMatchPoints,
  SubmissionPlayerMatch,
  TeamMatch,
} from '../services/match.type';
import type { PerSide } from './compute-match';
import type { LocalMatchResult } from './local-results';
import { getLivePath, getPutUpPath } from './match-paths';
import {
  getFirstPutUpSide,
  getNextPutUpOrder,
  getPlayerMatch,
  isNightLive,
  isSubmittedByBothTeams,
  isSubmittedBySide,
  MATCH_ORDERS,
} from './team-match';

// The night page refetches this often while the scoreboard still waits on a phone.
export const PLAY_DAY_POLL_MS = 2000;

// SUBMITTED: the viewer's team has sent it with its scorecard (for a viewer on neither roster,
// both teams have). ENTERED: finished on this phone and not sent yet. Both count as entered.
export type PlayDayCardStatus = 'SUBMITTED' | 'ENTERED' | 'LIVE' | 'UP_NEXT' | 'NOT_STARTED';

// What a played card shows under the players, from the viewer's team's result.
export interface PlayDayCardStats {
  // The match's innings; null for a result sent without them.
  innings: number | null;
  defensiveShots: PerSide<number>;
  timeouts: PerSide<number>;
  lagWinner: MatchSide | null;
}

export interface PlayDayCard {
  order: number;
  status: PlayDayCardStatus;
  // null while the match is not put up.
  playerMatch: PlayerMatch | null;
  // The points in the viewer's team's result, finished on this phone or sent; null while it is
  // neither, or the viewer is on neither roster.
  points: PlayerMatchPoints | null;
  // Same source as points; null when points are, or for a sent result this phone has not read.
  stats: PlayDayCardStats | null;
  // The team that puts up first in this match.
  putUpSide: MatchSide | null;
  // Where tapping the card goes; null when it is not a link.
  path: string | null;
}

export interface PlayDayBoard {
  cards: PlayDayCard[];
  // Team points from the viewer's team's results.
  teamPoints: PerSide<number>;
  enteredCount: number;
  matchesLeft: number;
}

const isSubmitted = (playerMatch: PlayerMatch, viewerSide: MatchSide | null): boolean => {
  return viewerSide
    ? isSubmittedBySide(playerMatch, viewerSide)
    : isSubmittedByBothTeams(playerMatch);
};

const isEnteredStatus = (status: PlayDayCardStatus): boolean => {
  return status === 'SUBMITTED' || status === 'ENTERED';
};

const getCardStatus = (
  teamMatch: TeamMatch,
  order: number,
  localResult: LocalMatchResult | undefined,
): PlayDayCardStatus => {
  const playerMatch = getPlayerMatch(teamMatch, order);

  if (playerMatch) {
    if (isSubmitted(playerMatch, teamMatch.viewer_side)) {
      return 'SUBMITTED';
    }
    return localResult ? 'ENTERED' : 'LIVE';
  }

  return getNextPutUpOrder(teamMatch) === order ? 'UP_NEXT' : 'NOT_STARTED';
};

// Only a roster member gets links; put-up refuses a match that is not next, and a submitted
// match can no longer be scored.
const getCardPath = (teamMatch: TeamMatch, order: number, status: PlayDayCardStatus) => {
  if (!teamMatch.viewer_side) {
    return null;
  }

  switch (status) {
    case 'ENTERED':
    case 'LIVE':
      return getLivePath(teamMatch.id, order);
    case 'UP_NEXT':
      return getPutUpPath(teamMatch.id, order);
    case 'SUBMITTED':
    case 'NOT_STARTED':
      return null;
  }
};

// A result finished on this phone wins over the sent one: it is what the next submit sends.
const getCardPoints = (
  playerMatch: PlayerMatch | null,
  localResult: LocalMatchResult | undefined,
): PlayerMatchPoints | null => {
  const localPoints = localResult?.state.points;
  if (localPoints) {
    return { home_points: localPoints.HOME, away_points: localPoints.AWAY };
  }

  return playerMatch?.viewer_team_points ?? null;
};

// Like the points: this phone's result first, then the one the team sent.
const getCardStats = (
  localResult: LocalMatchResult | undefined,
  sentMatch: SubmissionPlayerMatch | undefined,
): PlayDayCardStats | null => {
  if (localResult) {
    const { state } = localResult;
    return {
      innings: state.matchInnings,
      defensiveShots: state.defensiveShots,
      timeouts: state.timeoutsUsed,
      lagWinner: state.lagWinner,
    };
  }
  if (!sentMatch) {
    return null;
  }

  return {
    innings: sentMatch.total_innings,
    defensiveShots: { HOME: sentMatch.home_def_shots, AWAY: sentMatch.away_def_shots },
    timeouts: { HOME: sentMatch.home_timeouts, AWAY: sentMatch.away_timeouts },
    lagWinner: sentMatch.lag_winner_side,
  };
};

// The night as the viewer's team has it: league-be's team match, with the matches this phone
// finished (localResults) entered, and the details of what the team sent (sentMatches).
export const getPlayDayBoard = (
  teamMatch: TeamMatch,
  localResults: LocalMatchResult[] = [],
  sentMatches: SubmissionPlayerMatch[] = [],
): PlayDayBoard => {
  const cards = MATCH_ORDERS.map((order): PlayDayCard => {
    const playerMatch = getPlayerMatch(teamMatch, order);
    const localResult = localResults.find((result) => result.order === order);
    const status = getCardStatus(teamMatch, order, localResult);
    const sentMatch = sentMatches.find((match) => match.match_order === order);
    const isEntered = isEnteredStatus(status);

    return {
      order,
      status,
      playerMatch,
      points: isEntered ? getCardPoints(playerMatch, localResult) : null,
      stats: isEntered ? getCardStats(localResult, sentMatch) : null,
      putUpSide: getFirstPutUpSide(teamMatch, order),
      path: getCardPath(teamMatch, order, status),
    };
  });
  const teamPoints = cards.reduce(
    (sum, card) => ({
      HOME: sum.HOME + (card.points?.home_points ?? 0),
      AWAY: sum.AWAY + (card.points?.away_points ?? 0),
    }),
    { HOME: 0, AWAY: 0 },
  );
  const enteredCount = cards.filter((card) => isEnteredStatus(card.status)).length;

  return {
    cards,
    teamPoints,
    enteredCount,
    matchesLeft: MATCH_ORDERS.length - enteredCount,
  };
};

// Poll while another phone may still move the night on (isNightLive): until both teams have
// submitted their scorecards, since results reach league-be only with a submit.
export const getPlayDayPollInterval = (teamMatch: TeamMatch | undefined): number | false => {
  if (!teamMatch || !isNightLive(teamMatch)) {
    return false;
  }

  return PLAY_DAY_POLL_MS;
};
