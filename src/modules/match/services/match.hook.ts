import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ApiRequestError } from '@/shared/utils/errors';

import { MatchesAPI } from './match.api';
import type { TeamMatch, UpdateFirstPutUpInput } from './match.type';

export const MATCH_KEYS = {
  ALL: ['matches'],
  TEAM_MATCHES: ['matches', 'team-match'],
} as const;

export const matchQueries = {
  teamMatch: (teamMatchId: string) => {
    return queryOptions({
      queryKey: [...MATCH_KEYS.TEAM_MATCHES, teamMatchId],
      queryFn: () => {
        return MatchesAPI.fetchTeamMatch(teamMatchId);
      },
    });
  },
};

export const useTeamMatch = (teamMatchId: string): UseQueryResult<TeamMatch> => {
  return useQuery(matchQueries.teamMatch(teamMatchId));
};

export interface UpdateFirstPutUpVariables {
  teamMatchId: string;
  input: UpdateFirstPutUpInput;
}

// The response is the whole team match, so it replaces the cached one without a refetch.
export const useUpdateFirstPutUp = (): UseMutationResult<
  TeamMatch,
  ApiRequestError,
  UpdateFirstPutUpVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<TeamMatch, ApiRequestError, UpdateFirstPutUpVariables>({
    mutationFn: ({ teamMatchId, input }) => {
      return MatchesAPI.updateFirstPutUp(teamMatchId, input);
    },
    onSuccess: (teamMatch) => {
      queryClient.setQueryData(matchQueries.teamMatch(teamMatch.id).queryKey, teamMatch);
    },
  });
};
