import type { QueryKey, UseMutationResult } from '@tanstack/react-query';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { TeamsAPI } from '@/api/teamsAPI';
import type { ApiRequestError } from '@/lib/errors';
import { invalidateKeys } from '@/lib/query-client';
import { PLAYER_KEYS } from '@/queries/players';
import { TEAM_KEYS, teamQueries } from '@/queries/teams';
import type {
  BulkDeleteTeamsResult,
  CreateTeamInput,
  RosterConfirmation,
  RosterEntryKey,
  RosterPlayer,
  Team,
  TransferRosterPlayerInput,
  UpdateTeamInput,
} from '@/types/teams';

export interface UpdateTeamVariables {
  teamId: string;
  input: UpdateTeamInput;
}

export interface TeamDivisionVariables {
  teamId: string;
  divisionId: string;
}

export interface TransferRosterPlayerVariables {
  rosterEntry: RosterEntryKey;
  input: TransferRosterPlayerInput;
}

const rosterKeyOf = (teamId: string): QueryKey => {
  return [...TEAM_KEYS.ROSTERS, teamId];
};

export const useCreateTeam = (): UseMutationResult<Team, ApiRequestError, CreateTeamInput> => {
  const queryClient = useQueryClient();

  return useMutation<Team, ApiRequestError, CreateTeamInput>({
    mutationFn: (input) => {
      return TeamsAPI.createTeam(input);
    },
    onSuccess: async () => {
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS]);
    },
  });
};

// A captain change also moves is_captain on the roster rows.
export const useUpdateTeam = (): UseMutationResult<Team, ApiRequestError, UpdateTeamVariables> => {
  const queryClient = useQueryClient();

  return useMutation<Team, ApiRequestError, UpdateTeamVariables>({
    mutationFn: ({ teamId, input }) => {
      return TeamsAPI.updateTeam(teamId, input);
    },
    onSuccess: async (team) => {
      queryClient.setQueryData(teamQueries.detail(team.id).queryKey, team);
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS, rosterKeyOf(team.id)]);
    },
  });
};

export const useDeleteTeam = (): UseMutationResult<void, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiRequestError, string>({
    mutationFn: (teamId) => {
      return TeamsAPI.deleteTeam(teamId);
    },
    onSuccess: async () => {
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS]);
    },
  });
};

export const useDeleteTeamPermanently = (): UseMutationResult<void, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiRequestError, string>({
    mutationFn: (teamId) => {
      return TeamsAPI.deleteTeamPermanently(teamId);
    },
    onSuccess: async () => {
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS]);
    },
  });
};

export const useBulkDeleteTeams = (): UseMutationResult<
  BulkDeleteTeamsResult,
  ApiRequestError,
  string[]
> => {
  const queryClient = useQueryClient();

  return useMutation<BulkDeleteTeamsResult, ApiRequestError, string[]>({
    mutationFn: (teamIds) => {
      return TeamsAPI.bulkDeleteTeams(teamIds);
    },
    onSuccess: async () => {
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS]);
    },
  });
};

export const useBulkDeleteTeamsPermanently = (): UseMutationResult<
  BulkDeleteTeamsResult,
  ApiRequestError,
  string[]
> => {
  const queryClient = useQueryClient();

  return useMutation<BulkDeleteTeamsResult, ApiRequestError, string[]>({
    mutationFn: (teamIds) => {
      return TeamsAPI.bulkDeleteTeamsPermanently(teamIds);
    },
    onSuccess: async () => {
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS]);
    },
  });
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
