import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiRequestError } from '@/shared/utils/errors';

import { MatchesAPI } from './match.api';
import { MATCH_KEYS, matchQueries } from './match.hook';
import type {
  ForfeitPlayerMatchInput,
  PlayerMatch,
  SubmissionPlayerMatch,
  TeamMatch,
  UpsertReplayRequestInput,
} from './match.type';

export const submissionQueries = {
  playerMatch: (teamMatchId: string, matchOrder: number) => {
    return queryOptions({
      queryKey: [...MATCH_KEYS.ALL, 'submission', teamMatchId, matchOrder],
      queryFn: () => {
        return MatchesAPI.fetchSubmissionPlayerMatch(teamMatchId, matchOrder);
      },
      // A 404 means the team has not sent it: nothing to retry.
      retry: false,
    });
  },
};

interface SubmissionPlayerMatchQueryOptions {
  // Ask only once the team has sent the match.
  isEnabled: boolean;
}

// The team's sent version of the match.
export const useSubmissionPlayerMatch = (
  teamMatchId: string,
  matchOrder: number,
  { isEnabled }: SubmissionPlayerMatchQueryOptions,
): UseQueryResult<SubmissionPlayerMatch> => {
  return useQuery({
    ...submissionQueries.playerMatch(teamMatchId, matchOrder),
    enabled: isEnabled,
  });
};

export interface PlayerMatchVariables {
  teamMatchId: string;
  matchOrder: number;
}

// The answers are the whole team match, so they replace the cached one.
export const useResetPlayerMatch = (): UseMutationResult<
  TeamMatch,
  ApiRequestError,
  PlayerMatchVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<TeamMatch, ApiRequestError, PlayerMatchVariables>({
    mutationFn: ({ teamMatchId, matchOrder }) => {
      return MatchesAPI.resetPlayerMatch(teamMatchId, matchOrder);
    },
    onSuccess: async (teamMatch) => {
      queryClient.setQueryData(matchQueries.teamMatch(teamMatch.id).queryKey, teamMatch);
      await invalidateKeys(queryClient, [MATCH_KEYS.PUT_UP_CANDIDATES]);
    },
  });
};

export interface ForfeitPlayerMatchVariables extends PlayerMatchVariables {
  input: ForfeitPlayerMatchInput;
}

export const useForfeitPlayerMatch = (): UseMutationResult<
  PlayerMatch,
  ApiRequestError,
  ForfeitPlayerMatchVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<PlayerMatch, ApiRequestError, ForfeitPlayerMatchVariables>({
    mutationFn: ({ teamMatchId, matchOrder, input }) => {
      return MatchesAPI.forfeitPlayerMatch(teamMatchId, matchOrder, input);
    },
    onSuccess: async (_, { teamMatchId }) => {
      await invalidateKeys(queryClient, [
        matchQueries.teamMatch(teamMatchId).queryKey,
        MATCH_KEYS.PUT_UP_CANDIDATES,
      ]);
    },
  });
};

export interface UpsertReplayRequestVariables extends PlayerMatchVariables {
  input: UpsertReplayRequestInput;
}

// The answer is the whole team match, so it replaces the cached one.
export const useUpsertReplayRequest = (): UseMutationResult<
  TeamMatch,
  ApiRequestError,
  UpsertReplayRequestVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<TeamMatch, ApiRequestError, UpsertReplayRequestVariables>({
    mutationFn: ({ teamMatchId, matchOrder, input }) => {
      return MatchesAPI.upsertReplayRequest(teamMatchId, matchOrder, input);
    },
    onSuccess: (teamMatch) => {
      queryClient.setQueryData(matchQueries.teamMatch(teamMatch.id).queryKey, teamMatch);
    },
  });
};
