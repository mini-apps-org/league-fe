import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, isNotFoundError } from '@/shared/utils/errors';

import type { MatchSide, PlayerMatch, PutUpCandidate, TeamMatch } from '../services/match.type';

const FIRST_MATCH_ORDER = 1;
const LAST_MATCH_ORDER = 5;

// league-be answers a malformed id with 400001 and an unknown one with 404001: either way the
// link points at no team match.
export const isMissingTeamMatch = (err: unknown): boolean => {
  return isNotFoundError(err) || (isApiError(err) && err.code === ERROR_CODE.VALIDATION_FAILED);
};

// `?order=N` from a link; anything but 1 to 5 falls back to Match 1.
export const getMatchOrder = (param: string | null): number => {
  const order = Number(param);

  if (!Number.isInteger(order) || order < FIRST_MATCH_ORDER || order > LAST_MATCH_ORDER) {
    return FIRST_MATCH_ORDER;
  }

  return order;
};

// The side that puts up first in Match `order`, read from the server's put_up_order; null
// until the coin flip is saved.
export const getFirstPutUpSide = (teamMatch: TeamMatch, order: number): MatchSide | null => {
  const putUpOrder = teamMatch.put_up_order;

  if (!putUpOrder) {
    return null;
  }

  return putUpOrder[order - 1] ?? null;
};

export const getTeamNameBySide = (teamMatch: TeamMatch, side: MatchSide): string => {
  return side === 'HOME' ? teamMatch.home_team_name : teamMatch.away_team_name;
};

export const getTeamIdBySide = (teamMatch: TeamMatch, side: MatchSide): string => {
  return side === 'HOME' ? teamMatch.home_team_id : teamMatch.away_team_id;
};

export const getPlayerNameBySide = (playerMatch: PlayerMatch, side: MatchSide): string => {
  return (side === 'HOME' ? playerMatch?.home_player_name : playerMatch?.away_player_name) ?? '';
};

export const getSkillLevelBySide = (playerMatch: PlayerMatch, side: MatchSide): number | null => {
  return side === 'HOME' ? playerMatch.home_skill_level : playerMatch.away_skill_level;
};

export const getRaceBySide = (playerMatch: PlayerMatch, side: MatchSide): number | null => {
  return side === 'HOME' ? playerMatch.home_race : playerMatch.away_race;
};

// The player match put up for Match `order`, or null while it is not put up.
export const getPlayerMatch = (teamMatch: TeamMatch, order: number): PlayerMatch | null => {
  return teamMatch.player_matches.find((playerMatch) => playerMatch.match_order === order) ?? null;
};

// The first match not put up yet; matches are put up in order. null once all five are.
export const getNextPutUpOrder = (teamMatch: TeamMatch): number | null => {
  for (let order = FIRST_MATCH_ORDER; order <= LAST_MATCH_ORDER; order++) {
    if (!getPlayerMatch(teamMatch, order)) {
      return order;
    }
  }

  return null;
};

// A player who already played tonight waits while the team has a fresh player; once the team
// is short of players, they may play twice. league-be checks the same rule, and the skill
// level cap, on Confirm.
export const isPutUpPlayable = (candidate: PutUpCandidate, isShortOfPlayers: boolean): boolean => {
  return candidate.played_match_orders.length === 0 || isShortOfPlayers;
};

export const isSubmittedBySide = (playerMatch: PlayerMatch, side: MatchSide): boolean => {
  return side === 'HOME'
    ? playerMatch.is_home_result_submitted
    : playerMatch.is_away_result_submitted;
};

export const isSubmittedByBothTeams = (playerMatch: PlayerMatch): boolean => {
  return playerMatch.is_home_result_submitted && playerMatch.is_away_result_submitted;
};

// Why Match `order` cannot be put up yet: an earlier match is not put up, or still waits for a
// team's result. A night is put up one match at a time; league-be holds the same rule.
export type PutUpWait =
  | { reason: 'EARLIER_NOT_PUT_UP'; order: number }
  | { reason: 'RESULTS_MISSING'; playerMatch: PlayerMatch };

export const getPutUpWait = (teamMatch: TeamMatch, order: number): PutUpWait | null => {
  for (let earlierOrder = FIRST_MATCH_ORDER; earlierOrder < order; earlierOrder++) {
    const playerMatch = getPlayerMatch(teamMatch, earlierOrder);

    if (!playerMatch) {
      return { reason: 'EARLIER_NOT_PUT_UP', order: earlierOrder };
    }

    if (!isSubmittedByBothTeams(playerMatch)) {
      return { reason: 'RESULTS_MISSING', playerMatch };
    }
  }

  return null;
};

export interface MatchNames {
  // The player put up on each side, or the team's name on a row without one.
  players: Record<MatchSide, string>;
  teams: Record<MatchSide, string>;
}

export const getMatchNames = (teamMatch: TeamMatch, playerMatch: PlayerMatch): MatchNames => {
  return {
    players: {
      HOME: getPlayerNameBySide(playerMatch, 'HOME'),
      AWAY: getPlayerNameBySide(playerMatch, 'AWAY'),
    },
    teams: {
      HOME: getTeamNameBySide(teamMatch, 'HOME'),
      AWAY: getTeamNameBySide(teamMatch, 'AWAY'),
    },
  };
};

// The match the night page's put-up link opens: the last match put up while it still waits
// for a team's result (its put-up page shows Score or the wait), otherwise the next match to
// put up. null once all five are put up and both teams have sent every result.
export const getPutUpLinkOrder = (teamMatch: TeamMatch): number | null => {
  const waiting = teamMatch.player_matches.find((playerMatch) => {
    return !isSubmittedByBothTeams(playerMatch);
  });

  return waiting ? waiting.match_order : getNextPutUpOrder(teamMatch);
};

// Another phone may still move the team match on: the coin flip, a put-up, a result. True until
// all five matches are put up and both teams have sent every result.
export const isNightLive = (teamMatch: TeamMatch): boolean => {
  const isOpen = teamMatch.status === 'SCHEDULED' || teamMatch.status === 'IN_PROGRESS';

  return teamMatch.put_up_locked_by !== null || (isOpen && getPutUpLinkOrder(teamMatch) !== null);
};

export type MatchLoopState = 'NOT_PUT_UP' | 'PUTTING_UP' | 'SCORING' | 'RESULTS_IN';

// Where Match `order` is in the loop. Putting up is the next match while a phone holds the
// lock.
export const getMatchLoopState = (teamMatch: TeamMatch, order: number): MatchLoopState => {
  const playerMatch = getPlayerMatch(teamMatch, order);

  if (playerMatch) {
    return isSubmittedByBothTeams(playerMatch) ? 'RESULTS_IN' : 'SCORING';
  }

  if (teamMatch.put_up_locked_by !== null && getNextPutUpOrder(teamMatch) === order) {
    return 'PUTTING_UP';
  }

  return 'NOT_PUT_UP';
};

export const MATCH_ORDERS = [1, 2, 3, 4, 5] as const;
