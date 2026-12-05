import { generatePath } from 'react-router';

import { ROUTES } from '@/utils';

export const getPlayerPath = (playerId: string): string => {
  return generatePath(ROUTES.ADMIN_PLAYER, { id: playerId });
};
