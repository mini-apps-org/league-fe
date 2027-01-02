import type {
  InfiniteData,
  UseInfiniteQueryResult,
  UseMutationResult,
  UseQueryResult,
} from '@tanstack/react-query';
import {
  infiniteQueryOptions,
  queryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { RosterEntryKey, RosterPlayer } from '@/modules/team';
import { TEAM_KEYS, TeamsAPI } from '@/modules/team';
import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiPage } from '@/shared/types/api';
import type { ApiRequestError } from '@/shared/utils/errors';
import { FIRST_PAGE_CURSOR, getNextCursor } from '@/shared/utils/paging';

import { PlayersAPI } from './player.api';
import type {
  CreatePlayerInput,
  Player,
  PlayerListItem,
  PlayerListParams,
  UpdatePlayerInput,
} from './player.type';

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

export interface UpdatePlayerVariables {
  playerId: string;
  input: UpdatePlayerInput;
}

export const useCreatePlayer = (): UseMutationResult<
  Player,
  ApiRequestError,
  CreatePlayerInput
> => {
  const queryClient = useQueryClient();

  return useMutation<Player, ApiRequestError, CreatePlayerInput>({
    mutationFn: (input) => {
      return PlayersAPI.createPlayer(input);
    },
    onSuccess: async (player) => {
      queryClient.setQueryData(playerQueries.detail(player.id).queryKey, player);
      await invalidateKeys(queryClient, [PLAYER_KEYS.LISTS]);
    },
  });
};

// Rosters show name, skill level and fees, so they refetch too.
export const useUpdatePlayer = (): UseMutationResult<
  Player,
  ApiRequestError,
  UpdatePlayerVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<Player, ApiRequestError, UpdatePlayerVariables>({
    mutationFn: ({ playerId, input }) => {
      return PlayersAPI.updatePlayer(playerId, input);
    },
    onSuccess: async (player) => {
      queryClient.setQueryData(playerQueries.detail(player.id).queryKey, player);
      await invalidateKeys(queryClient, [PLAYER_KEYS.LISTS, TEAM_KEYS.ROSTERS]);
    },
  });
};

// The profile's Add to team: the same roster write as Team details, seen from the player.
export const useAddPlayerToTeam = (): UseMutationResult<
  RosterPlayer,
  ApiRequestError,
  RosterEntryKey
> => {
  const queryClient = useQueryClient();

  return useMutation<RosterPlayer, ApiRequestError, RosterEntryKey>({
    mutationFn: (rosterEntry) => {
      return TeamsAPI.addRosterPlayer(rosterEntry);
    },
    onSuccess: async (_, { teamId, playerId }) => {
      await invalidateKeys(queryClient, [
        [...TEAM_KEYS.ROSTERS, teamId],
        playerQueries.detail(playerId).queryKey,
        PLAYER_KEYS.LISTS,
      ]);
    },
  });
};

// A lookup on submit, so a mutation: it runs once per submit and always asks the server.
// Null when no player has that member ID.
export const useFindPlayerByMemberId = (): UseMutationResult<
  PlayerListItem | null,
  ApiRequestError,
  string
> => {
  return useMutation<PlayerListItem | null, ApiRequestError, string>({
    mutationFn: (memberId) => {
      return PlayersAPI.fetchPlayerByMemberId(memberId);
    },
  });
};

export const usePlayers = (
  params: PlayerListParams,
): UseInfiniteQueryResult<InfiniteData<ApiPage<PlayerListItem>>> => {
  return useInfiniteQuery(playerQueries.list(params));
};

export const usePlayer = (playerId: string): UseQueryResult<Player> => {
  return useQuery(playerQueries.detail(playerId));
};
