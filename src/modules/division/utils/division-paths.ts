import { generatePath } from 'react-router';

import { ROUTES } from '@/shared/constants';

export const getDivisionPath = (divisionId: string): string => {
  return generatePath(ROUTES.ADMIN_DIVISION, { id: divisionId });
};
