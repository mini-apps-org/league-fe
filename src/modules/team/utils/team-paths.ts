import { generatePath } from 'react-router';

import { ROUTES } from '@/shared/constants';

export const getTeamPath = (teamId: string): string => {
  return generatePath(ROUTES.ADMIN_TEAM, { id: teamId });
};
