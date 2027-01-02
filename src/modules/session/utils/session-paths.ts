import { generatePath } from 'react-router';

import { ROUTES } from '@/shared/constants';

export const getSessionPath = (sessionId: string): string => {
  return generatePath(ROUTES.ADMIN_SESSION, { sessionId });
};

// The schedule page, open on one division's tab when given.
export const getSessionSchedulePath = (sessionId: string, divisionId?: string): string => {
  const path = generatePath(ROUTES.ADMIN_SESSION_SCHEDULE, { sessionId });

  return divisionId === undefined ? path : `${path}?division=${encodeURIComponent(divisionId)}`;
};
