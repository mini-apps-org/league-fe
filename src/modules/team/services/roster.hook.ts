import type {
  InfiniteData,
  UseInfiniteQueryResult,
  UseMutationResult,
  UseQueryResult,
} from '@tanstack/react-query';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { PLAYER_KEYS } from '@/modules/player';
import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiPage } from '@/shared/types/api';
import type { ApiRequestError } from '@/shared/utils/errors';

import { TeamsAPI } from './team.api';
import { rosterKeyOf, teamQueries } from './team.hook';
import type {
  RosterConfirmation,
  RosterEntryKey,
  RosterEvent,
  RosterListParams,
  RosterPlayer,
  TransferRosterPlayerInput,
} from './team.type';

export interface TeamDivisionVariables {
  teamId: string;
  divisionId: string;
}

export interface TransferRosterPlayerVariables {
  rosterEntry: RosterEntryKey;
  input: TransferRosterPlayerInput;
}

export const useRoster = (
  teamId: string,
  params: RosterListParams,
): UseInfiniteQueryResult<InfiniteData<ApiPage<RosterPlayer>>> => {
  return useInfiniteQuery(teamQueries.roster(teamId, params));
};

export const useRosterHistory = (
  teamId: string,
  divisionId: string,
): UseInfiniteQueryResult<InfiniteData<ApiPage<RosterEvent>>> => {
  return useInfiniteQuery(teamQueries.rosterHistory(teamId, divisionId));
};

export const useRosterConfirmation = (
  teamId: string,
  divisionId: string,
): UseQueryResult<RosterConfirmation> => {
  return useQuery(teamQueries.rosterConfirmation(teamId, divisionId));
};

// A roster place also shows on the player's profile and in the Players list.
export const useAddRosterPlayer = (): UseMutationResult<
  RosterPlayer,
  ApiRequestError,
  RosterEntryKey
> => {
  const queryClient = useQueryClient();

  return useMutation<RosterPlayer, ApiRequestError, RosterEntryKey>({
    mutationFn: (rosterEntry) => {
      return TeamsAPI.addRosterPlayer(rosterEntry);
    },
    onSuccess: async (_, { teamId }) => {
      await invalidateKeys(queryClient, [rosterKeyOf(teamId), PLAYER_KEYS.ALL]);
    },
  });
};

// Both rosters change, and the player's teams on their profile and in the Players list.
export const useTransferRosterPlayer = (): UseMutationResult<
  RosterPlayer,
  ApiRequestError,
  TransferRosterPlayerVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<RosterPlayer, ApiRequestError, TransferRosterPlayerVariables>({
    mutationFn: ({ rosterEntry, input }) => {
      return TeamsAPI.transferRosterPlayer(rosterEntry, input);
    },
    onSuccess: async (_, { rosterEntry, input }) => {
      await invalidateKeys(queryClient, [
        rosterKeyOf(rosterEntry.teamId),
        rosterKeyOf(input.team_id),
        PLAYER_KEYS.ALL,
      ]);
    },
  });
};

// Confirming adds a CONFIRMED event to the history, so that refetches too.
export const useConfirmRoster = (): UseMutationResult<
  RosterConfirmation,
  ApiRequestError,
  TeamDivisionVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<RosterConfirmation, ApiRequestError, TeamDivisionVariables>({
    mutationFn: ({ teamId, divisionId }) => {
      return TeamsAPI.confirmRoster(teamId, divisionId);
    },
    onSuccess: async (confirmation, { teamId, divisionId }) => {
      queryClient.setQueryData(
        teamQueries.rosterConfirmation(teamId, divisionId).queryKey,
        confirmation,
      );
      await invalidateKeys(queryClient, [teamQueries.rosterHistory(teamId, divisionId).queryKey]);
    },
  });
};

export const useRemoveRosterPlayer = (): UseMutationResult<
  void,
  ApiRequestError,
  RosterEntryKey
> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiRequestError, RosterEntryKey>({
    mutationFn: (rosterEntry) => {
      return TeamsAPI.removeRosterPlayer(rosterEntry);
    },
    onSuccess: async (_, { teamId }) => {
      await invalidateKeys(queryClient, [rosterKeyOf(teamId), PLAYER_KEYS.ALL]);
    },
  });
};
