import type { InfiniteData, UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { playerQueries } from '@/queries/players';
import type { ApiPage } from '@/types/api';
import type { Player, PlayerListItem, PlayerListParams } from '@/types/players';

export const usePlayers = (
  params: PlayerListParams,
): UseInfiniteQueryResult<InfiniteData<ApiPage<PlayerListItem>>> => {
  return useInfiniteQuery(playerQueries.list(params));
};

export const usePlayer = (playerId: string): UseQueryResult<Player> => {
  return useQuery(playerQueries.detail(playerId));
};
