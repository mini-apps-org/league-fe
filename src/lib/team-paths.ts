import { generatePath } from 'react-router';

import { ROUTES } from '@/utils';

export const getTeamPath = (teamId: string): string => {
  return generatePath(ROUTES.ADMIN_TEAM, { id: teamId });
};
