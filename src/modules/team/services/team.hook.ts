import type {
  InfiniteData,
  QueryKey,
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

import { DIVISION_KEYS } from '@/modules/division';
import type { VenueOption } from '@/modules/session';
import { leagueQueries } from '@/modules/session';
import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiPage } from '@/shared/types/api';
import type { ApiRequestError } from '@/shared/utils/errors';
import { FIRST_PAGE_CURSOR, getNextCursor } from '@/shared/utils/paging';

import { TeamsAPI } from './team.api';
import type {
  BulkDeleteTeamsResult,
  CreateTeamInput,
  RosterListParams,
  Team,
  TeamListParams,
  UpdateTeamInput,
} from './team.type';

// Prefixes for invalidation. Filters, sort and page size sit in each list key, so changing any
// of them starts again from page one: a cursor is only valid for the sort that made it.
export const TEAM_KEYS = {
  ALL: ['teams'],
  LISTS: ['teams', 'list'],
  DETAILS: ['teams', 'detail'],
  ROSTERS: ['teams', 'roster'],
} as const;

export const teamQueries = {
  list: (params: TeamListParams) => {
    return infiniteQueryOptions({
      queryKey: [...TEAM_KEYS.LISTS, params],
      queryFn: ({ pageParam }) => {
        return TeamsAPI.fetchTeams(params, pageParam);
      },
      initialPageParam: FIRST_PAGE_CURSOR,
      getNextPageParam: getNextCursor,
    });
  },

  detail: (teamId: string) => {
    return queryOptions({
      queryKey: [...TEAM_KEYS.DETAILS, teamId],
      queryFn: () => {
        return TeamsAPI.fetchTeam(teamId);
      },
    });
  },

  // A team has one roster per division it entered, so the division is part of the key.
  roster: (teamId: string, params: RosterListParams) => {
    return infiniteQueryOptions({
      queryKey: [...TEAM_KEYS.ROSTERS, teamId, params],
      queryFn: ({ pageParam }) => {
        return TeamsAPI.fetchRoster(teamId, params, pageParam);
      },
      initialPageParam: FIRST_PAGE_CURSOR,
      getNextPageParam: getNextCursor,
      enabled: params.division_id !== '',
    });
  },

  // History and confirmation sit under the roster prefix: every roster write already
  // invalidates it, and league-be logs each write and clears the confirmation on it.
  rosterHistory: (teamId: string, divisionId: string) => {
    return infiniteQueryOptions({
      queryKey: [...TEAM_KEYS.ROSTERS, teamId, 'history', divisionId],
      queryFn: ({ pageParam }) => {
        return TeamsAPI.fetchRosterHistory(teamId, divisionId, pageParam);
      },
      initialPageParam: FIRST_PAGE_CURSOR,
      getNextPageParam: getNextCursor,
      enabled: divisionId !== '',
    });
  },

  rosterConfirmation: (teamId: string, divisionId: string) => {
    return queryOptions({
      queryKey: [...TEAM_KEYS.ROSTERS, teamId, 'confirmation', divisionId],
      queryFn: () => {
        return TeamsAPI.fetchRosterConfirmation(teamId, divisionId);
      },
      enabled: divisionId !== '',
    });
  },
};

export const rosterKeyOf = (teamId: string): QueryKey => {
  return [...TEAM_KEYS.ROSTERS, teamId];
};

export const useTeams = (
  params: TeamListParams,
): UseInfiniteQueryResult<InfiniteData<ApiPage<Team>>> => {
  return useInfiniteQuery(teamQueries.list(params));
};

export const useTeam = (teamId: string): UseQueryResult<Team> => {
  return useQuery(teamQueries.detail(teamId));
};

export const useVenueOptions = (): UseQueryResult<VenueOption[]> => {
  return useQuery(leagueQueries.venues());
};

export interface UpdateTeamVariables {
  teamId: string;
  input: UpdateTeamInput;
}

// Adding or deleting a team changes its division's team_count, so those writes refresh the
// divisions too.
export const useCreateTeam = (): UseMutationResult<Team, ApiRequestError, CreateTeamInput> => {
  const queryClient = useQueryClient();

  return useMutation<Team, ApiRequestError, CreateTeamInput>({
    mutationFn: (input) => {
      return TeamsAPI.createTeam(input);
    },
    onSuccess: async () => {
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS, DIVISION_KEYS.ALL]);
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
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS, DIVISION_KEYS.ALL]);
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
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS, DIVISION_KEYS.ALL]);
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
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS, DIVISION_KEYS.ALL]);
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
      await invalidateKeys(queryClient, [TEAM_KEYS.LISTS, DIVISION_KEYS.ALL]);
    },
  });
};
