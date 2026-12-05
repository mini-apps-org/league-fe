import type { UseMutationResult } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { PlayersAPI } from '@/api/playersAPI';
import { TeamsAPI } from '@/api/teamsAPI';
import type { ApiRequestError } from '@/lib/errors';
import { invalidateKeys } from '@/lib/query-client';
import { PLAYER_KEYS, playerQueries } from '@/queries/players';
import { TEAM_KEYS } from '@/queries/teams';
import type { CreatePlayerInput, Player, UpdatePlayerInput } from '@/types/players';
import type { RosterEntryKey, RosterPlayer } from '@/types/teams';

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
