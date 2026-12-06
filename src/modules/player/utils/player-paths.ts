import { generatePath } from 'react-router';

import { ROUTES } from '@/shared/constants';

export const getPlayerPath = (playerId: string): string => {
  return generatePath(ROUTES.ADMIN_PLAYER, { id: playerId });
};
