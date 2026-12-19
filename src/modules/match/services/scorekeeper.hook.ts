import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ApiRequestError } from '@/shared/utils/errors';

import { MatchesAPI } from './match.api';
import { MATCH_KEYS } from './match.hook';
import type {
  Scorekeeper,
  ScorekeeperList,
  TakeoverRequest,
  UpdateTakeoverRequestInput,
} from './match.type';

// Both phones poll while a match page is open, so a take-over shows within about 2 s.
const SCOREKEEPER_POLL_MS = 2000;

const SCOREKEEPER_KEYS = {
  SCOREKEEPERS: [...MATCH_KEYS.ALL, 'scorekeepers'],
  TAKEOVER_REQUESTS: [...MATCH_KEYS.ALL, 'takeover-request'],
} as const;

export const scorekeeperQueries = {
  scorekeepers: (teamMatchId: string) => {
    return queryOptions({
      queryKey: [...SCOREKEEPER_KEYS.SCOREKEEPERS, teamMatchId],
      queryFn: () => {
        return MatchesAPI.fetchScorekeepers(teamMatchId);
      },
    });
  },

  takeoverRequest: (teamMatchId: string, requestId: string) => {
    return queryOptions({
      queryKey: [...SCOREKEEPER_KEYS.TAKEOVER_REQUESTS, teamMatchId, requestId],
      queryFn: () => {
        return MatchesAPI.fetchTakeoverRequest(teamMatchId, requestId);
      },
    });
  },
};

export const useScorekeepers = (teamMatchId: string): UseQueryResult<ScorekeeperList> => {
  return useQuery({
    ...scorekeeperQueries.scorekeepers(teamMatchId),
    refetchInterval: SCOREKEEPER_POLL_MS,
  });
};

// The requester's own request, polled until the scorekeeper answers or it is auto-granted.
export const useTakeoverRequest = (
  teamMatchId: string,
  requestId: string | null,
): UseQueryResult<TakeoverRequest> => {
  return useQuery({
    ...scorekeeperQueries.takeoverRequest(teamMatchId, requestId ?? ''),
    enabled: requestId !== null,
    refetchInterval: SCOREKEEPER_POLL_MS,
  });
};

export const useInvalidateScorekeepers = () => {
  const queryClient = useQueryClient();

  return async (teamMatchId: string) => {
    await queryClient.invalidateQueries({
      queryKey: scorekeeperQueries.scorekeepers(teamMatchId).queryKey,
    });
  };
};

export interface ScorekeeperMatchVariables {
  teamMatchId: string;
  matchOrder: number;
}

export const useClaimScorekeeper = (): UseMutationResult<
  Scorekeeper,
  ApiRequestError,
  ScorekeeperMatchVariables
> => {
  const invalidateScorekeepers = useInvalidateScorekeepers();

  return useMutation<Scorekeeper, ApiRequestError, ScorekeeperMatchVariables>({
    mutationFn: ({ teamMatchId, matchOrder }) => {
      return MatchesAPI.claimScorekeeper(teamMatchId, matchOrder);
    },
    onSettled: async (_, __, { teamMatchId }) => {
      await invalidateScorekeepers(teamMatchId);
    },
  });
};

export const useCreateTakeoverRequest = (): UseMutationResult<
  TakeoverRequest,
  ApiRequestError,
  ScorekeeperMatchVariables
> => {
  const invalidateScorekeepers = useInvalidateScorekeepers();

  return useMutation<TakeoverRequest, ApiRequestError, ScorekeeperMatchVariables>({
    mutationFn: ({ teamMatchId, matchOrder }) => {
      return MatchesAPI.createTakeoverRequest(teamMatchId, matchOrder);
    },
    onSettled: async (_, __, { teamMatchId }) => {
      await invalidateScorekeepers(teamMatchId);
    },
  });
};

export interface UpdateTakeoverRequestVariables {
  teamMatchId: string;
  requestId: string;
  input: UpdateTakeoverRequestInput;
}

// The answer replaces the cached request, so a cancelled request settles now, not on the next
// poll. The scorekeepers refetch: control may have moved.
export const useUpdateTakeoverRequest = (): UseMutationResult<
  TakeoverRequest,
  ApiRequestError,
  UpdateTakeoverRequestVariables
> => {
  const queryClient = useQueryClient();
  const invalidateScorekeepers = useInvalidateScorekeepers();

  return useMutation<TakeoverRequest, ApiRequestError, UpdateTakeoverRequestVariables>({
    mutationFn: ({ teamMatchId, requestId, input }) => {
      return MatchesAPI.updateTakeoverRequest(teamMatchId, requestId, input);
    },
    onSuccess: (request, { teamMatchId }) => {
      queryClient.setQueryData(
        scorekeeperQueries.takeoverRequest(teamMatchId, request.id).queryKey,
        request,
      );
    },
    onSettled: async (_, __, { teamMatchId }) => {
      await invalidateScorekeepers(teamMatchId);
    },
  });
};
