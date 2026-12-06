import type { PageNameProps } from '@/shared/hooks/usePageTitle';
import { isUUID } from '@/shared/utils/uuid';

import { usePlayer } from '../services/player.hook';

// The player profile's last breadcrumb. It reads the query the page already runs, so the
// header costs no extra request.
export const PlayerPageName = ({ params, fallback }: PageNameProps) => {
  const rawPlayerId = params.id ?? '';
  const playerQuery = usePlayer(isUUID(rawPlayerId) ? rawPlayerId : '');

  return playerQuery.data?.full_name ?? fallback;
};
