import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, isNotFoundError } from '@/shared/utils/errors';

import type { MatchSide, TeamMatch } from '../services/match.type';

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

  if (putUpOrder === null) {
    return null;
  }

  return putUpOrder[order - 1] ?? null;
};

export const getTeamNameBySide = (teamMatch: TeamMatch, side: MatchSide): string => {
  return side === 'HOME' ? teamMatch.home_team_name : teamMatch.away_team_name;
};
