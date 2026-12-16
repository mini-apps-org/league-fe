import { generatePath } from 'react-router';

import { ROUTES } from '@/shared/constants';

export const getSessionPath = (sessionId: string): string => {
  return generatePath(ROUTES.ADMIN_SESSION, { sessionId });
};
