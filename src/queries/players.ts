import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { PlayersAPI } from '@/api/playersAPI';
import { FIRST_PAGE_CURSOR, getNextCursor } from '@/lib/paging';
import type { PlayerListParams } from '@/types/players';

// Prefixes for invalidation. Filters, sort and page size sit in the list key, so changing any
// of them starts again from page one.
export const PLAYER_KEYS = {
  ALL: ['players'],
  LISTS: ['players', 'list'],
  DETAILS: ['players', 'detail'],
} as const;

export const playerQueries = {
  list: (params: PlayerListParams) => {
    return infiniteQueryOptions({
      queryKey: [...PLAYER_KEYS.LISTS, params],
      queryFn: ({ pageParam }) => {
        return PlayersAPI.fetchPlayers(params, pageParam);
      },
      initialPageParam: FIRST_PAGE_CURSOR,
      getNextPageParam: getNextCursor,
    });
  },

  detail: (playerId: string) => {
    return queryOptions({
      queryKey: [...PLAYER_KEYS.DETAILS, playerId],
      queryFn: () => {
        return PlayersAPI.fetchPlayer(playerId);
      },
      enabled: playerId !== '',
    });
  },
};
