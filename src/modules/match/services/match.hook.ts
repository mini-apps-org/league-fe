import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiRequestError } from '@/shared/utils/errors';

import { MatchesAPI } from './match.api';
import type {
  PlayerMatch,
  PutUpCandidates,
  PutUpPlayerMatchInput,
  SubmitPlayerMatchResultInput,
  TeamMatch,
  UpdateFirstPutUpInput,
} from './match.type';

export const MATCH_KEYS = {
  ALL: ['matches'],
  TEAM_MATCHES: ['matches', 'team-match'],
  PUT_UP_CANDIDATES: ['matches', 'put-up-candidates'],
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

  putUpCandidates: (teamMatchId: string, teamId: string) => {
    return queryOptions({
      queryKey: [...MATCH_KEYS.PUT_UP_CANDIDATES, teamMatchId, teamId],
      queryFn: () => {
        return MatchesAPI.fetchPutUpCandidates(teamMatchId, teamId);
      },
    });
  },
};

interface TeamMatchQueryOptions {
  // Milliseconds between refetches, for screens that wait on another phone. A function
  // decides from the last answer, and false stops the polling.
  refetchInterval?: number | ((teamMatch: TeamMatch | undefined) => number | false);
}

export const useTeamMatch = (
  teamMatchId: string,
  { refetchInterval }: TeamMatchQueryOptions = {},
): UseQueryResult<TeamMatch> => {
  return useQuery({
    ...matchQueries.teamMatch(teamMatchId),
    refetchInterval:
      typeof refetchInterval === 'function'
        ? (query) => {
            return refetchInterval(query.state.data);
          }
        : refetchInterval,
  });
};

export const usePutUpCandidates = (
  teamMatchId: string,
  teamId: string,
): UseQueryResult<PutUpCandidates> => {
  return useQuery(matchQueries.putUpCandidates(teamMatchId, teamId));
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

// The lock calls answer with the whole team match, so it replaces the cached one.
export const useClaimPutUpLock = (): UseMutationResult<TeamMatch, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<TeamMatch, ApiRequestError, string>({
    mutationFn: (teamMatchId) => {
      return MatchesAPI.claimPutUpLock(teamMatchId);
    },
    onSuccess: (teamMatch) => {
      queryClient.setQueryData(matchQueries.teamMatch(teamMatch.id).queryKey, teamMatch);
    },
  });
};

export const useReleasePutUpLock = (): UseMutationResult<TeamMatch, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<TeamMatch, ApiRequestError, string>({
    mutationFn: (teamMatchId) => {
      return MatchesAPI.releasePutUpLock(teamMatchId);
    },
    onSuccess: (teamMatch) => {
      queryClient.setQueryData(matchQueries.teamMatch(teamMatch.id).queryKey, teamMatch);
    },
  });
};

export interface PutUpPlayerMatchVariables {
  teamMatchId: string;
  matchOrder: number;
  input: PutUpPlayerMatchInput;
}

// league-be releases the lock with the Confirm. The cached team match drops it at once, so the
// renewal timer stops before it could claim the lock again, then both lists refetch: who has
// played tonight has changed.
export const usePutUpPlayerMatch = (): UseMutationResult<
  PlayerMatch,
  ApiRequestError,
  PutUpPlayerMatchVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<PlayerMatch, ApiRequestError, PutUpPlayerMatchVariables>({
    mutationFn: ({ teamMatchId, matchOrder, input }) => {
      return MatchesAPI.putUpPlayerMatch(teamMatchId, matchOrder, input);
    },
    onSuccess: async (playerMatch, { teamMatchId }) => {
      const teamMatchKey = matchQueries.teamMatch(teamMatchId).queryKey;

      queryClient.setQueryData(teamMatchKey, (teamMatch) => {
        if (!teamMatch) {
          return teamMatch;
        }

        return {
          ...teamMatch,
          put_up_locked_by: null,
          put_up_locked_by_name: null,
          put_up_locked_until: null,
          player_matches: [...teamMatch.player_matches, playerMatch],
        };
      });
      await invalidateKeys(queryClient, [teamMatchKey, MATCH_KEYS.PUT_UP_CANDIDATES]);
    },
  });
};

export interface SubmitPlayerMatchResultVariables {
  teamMatchId: string;
  matchOrder: number;
  input: SubmitPlayerMatchResultInput;
}

// The answer is the player match with its submitted flags, so the night refetches: the next
// put-up waits on both teams' results.
export const useSubmitPlayerMatchResult = (): UseMutationResult<
  PlayerMatch,
  ApiRequestError,
  SubmitPlayerMatchResultVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<PlayerMatch, ApiRequestError, SubmitPlayerMatchResultVariables>({
    mutationFn: ({ teamMatchId, matchOrder, input }) => {
      return MatchesAPI.submitPlayerMatchResult(teamMatchId, matchOrder, input);
    },
    onSuccess: async (_, { teamMatchId }) => {
      await invalidateKeys(queryClient, [
        matchQueries.teamMatch(teamMatchId).queryKey,
        [...MATCH_KEYS.ALL, 'submission', teamMatchId],
      ]);
    },
  });
};
