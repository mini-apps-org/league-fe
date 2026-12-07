import type { PageNameProps } from '@/shared/hooks/usePageTitle';

import { useDivision } from '../services/division.hook';

// The division details page's last breadcrumb. It reads the query the page already runs, so the
// header costs no extra request.
export const DivisionPageName = ({ params, fallback }: PageNameProps) => {
  const divisionQuery = useDivision(params.id ?? '');

  return divisionQuery.data?.name ?? fallback;
};
