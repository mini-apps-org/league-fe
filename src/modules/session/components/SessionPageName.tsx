import type { PageNameProps } from '@/shared/hooks/usePageTitle';

import { useSession } from '../services/session.hook';

export const SessionPageName = ({ params, fallback }: PageNameProps) => {
  const sessionQuery = useSession(params.sessionId ?? '');

  return sessionQuery.data?.name ?? fallback;
};
