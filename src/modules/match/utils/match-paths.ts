import { generatePath } from 'react-router';

import { ROUTES } from '@/shared/constants';

export const getPutUpPath = (teamMatchId: string, order: number): string => {
  return `${generatePath(ROUTES.TEAM_MATCH_PUT_UP, { id: teamMatchId })}?order=${order}`;
};

export const getLivePath = (teamMatchId: string, order: number): string => {
  return generatePath(ROUTES.TEAM_MATCH_LIVE, { id: teamMatchId, order: String(order) });
};
