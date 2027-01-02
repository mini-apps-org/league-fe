import type { QueryClient, UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import {
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { leagueQueries } from '@/modules/session';
import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiRequestError } from '@/shared/utils/errors';
import { isAnyConflictError, isNotFoundError } from '@/shared/utils/errors';

import { type ScheduleMatchKey, SchedulesAPI } from './schedule.api';
import type {
  CreateMatchInput,
  DeleteMatchInput,
  DivisionNoPlayDate,
  DivisionNoPlayDateInput,
  DivisionSchedule,
  GenerateScheduleInput,
  MatchChecks,
  SessionNoPlayDate,
  SessionNoPlayDatesResult,
  SessionSchedule,
  UpdateMatchInput,
} from './schedule.type';

export const SCHEDULE_KEYS = {
  ALL: ['schedules'],
  SESSIONS: ['schedules', 'session'],
  DIVISIONS: ['schedules', 'division'],
  NO_PLAY: ['schedules', 'no-play'],
} as const;

export interface MatchChecksRequest {
  key: ScheduleMatchKey;
  input: UpdateMatchInput;
}

export const scheduleQueries = {
  session: (sessionId: string) => {
    return queryOptions({
      queryKey: [...SCHEDULE_KEYS.SESSIONS, sessionId],
      queryFn: () => {
        return SchedulesAPI.fetchSessionSchedules(sessionId);
      },
    });
  },

  division: (divisionId: string) => {
    return queryOptions({
      queryKey: [...SCHEDULE_KEYS.DIVISIONS, divisionId],
      queryFn: () => {
        return SchedulesAPI.fetchDivisionSchedule(divisionId);
      },
    });
  },

  sessionNoPlayDates: (sessionId: string) => {
    return queryOptions({
      queryKey: [...SCHEDULE_KEYS.NO_PLAY, 'session', sessionId],
      queryFn: () => {
        return SchedulesAPI.fetchSessionNoPlayDates(sessionId);
      },
    });
  },

  divisionNoPlayDates: (divisionId: string) => {
    return queryOptions({
      queryKey: [...SCHEDULE_KEYS.NO_PLAY, 'division', divisionId],
      queryFn: () => {
        return SchedulesAPI.fetchDivisionNoPlayDates(divisionId);
      },
    });
  },

  // Keyed by the whole input, so an answer for older input never shows, and never cached: the
  // other matches and the clock can change the answer.
  matchChecks: (request: MatchChecksRequest | null) => {
    return queryOptions<MatchChecks, ApiRequestError>({
      queryKey: ['schedule-match-checks', request],
      queryFn: !request
        ? skipToken
        : () => {
            return SchedulesAPI.checkMatchUpdate(request.key, request.input);
          },
      gcTime: 0,
      staleTime: 0,
      retry: false,
    });
  },
};

export const useSessionSchedules = (sessionId: string): UseQueryResult<SessionSchedule[]> => {
  return useQuery(scheduleQueries.session(sessionId));
};

export const useDivisionSchedule = (divisionId: string): UseQueryResult<DivisionSchedule> => {
  return useQuery(scheduleQueries.division(divisionId));
};

export const useSessionNoPlayDates = (sessionId: string): UseQueryResult<SessionNoPlayDate[]> => {
  return useQuery(scheduleQueries.sessionNoPlayDates(sessionId));
};

export const useDivisionNoPlayDates = (
  divisionId: string,
): UseQueryResult<DivisionNoPlayDate[]> => {
  return useQuery(scheduleQueries.divisionNoPlayDates(divisionId));
};

export const useMatchChecks = (
  request: MatchChecksRequest | null,
): UseQueryResult<MatchChecks, ApiRequestError> => {
  return useQuery(scheduleQueries.matchChecks(request));
};

// A session's list shows how many weeks it has, so it changes with every schedule.
const refreshSchedules = async (queryClient: QueryClient): Promise<void> => {
  await invalidateKeys(queryClient, [SCHEDULE_KEYS.ALL, leagueQueries.allSessions()]);
};

// Every schedule write shares this: the answer is the new schedule, and a 409 or 404 means the
// screen is out of date, so it is refetched while the form keeps what was typed.
const useScheduleMutation = <TResult, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
): UseMutationResult<TResult, ApiRequestError, TVariables> => {
  const queryClient = useQueryClient();

  return useMutation<TResult, ApiRequestError, TVariables>({
    mutationFn,
    onSuccess: async () => {
      await refreshSchedules(queryClient);
    },
    onError: async (error) => {
      if (isAnyConflictError(error) || isNotFoundError(error)) {
        await refreshSchedules(queryClient);
      }
    },
  });
};

export const useGenerateSchedule = (
  divisionId: string,
): UseMutationResult<DivisionSchedule, ApiRequestError, GenerateScheduleInput> => {
  return useScheduleMutation((input: GenerateScheduleInput) => {
    return SchedulesAPI.generateSchedule(divisionId, input);
  });
};

export const useReplaceDivisionNoPlayDates = (
  divisionId: string,
): UseMutationResult<DivisionNoPlayDate[], ApiRequestError, DivisionNoPlayDateInput[]> => {
  return useScheduleMutation((dates: DivisionNoPlayDateInput[]) => {
    return SchedulesAPI.replaceDivisionNoPlayDates(divisionId, dates);
  });
};

export const useReplaceSessionNoPlayDates = (
  sessionId: string,
): UseMutationResult<SessionNoPlayDatesResult, ApiRequestError, SessionNoPlayDate[]> => {
  return useScheduleMutation((dates: SessionNoPlayDate[]) => {
    return SchedulesAPI.replaceSessionNoPlayDates(sessionId, dates);
  });
};

export const useDiscardDraft = (
  divisionId: string,
): UseMutationResult<void, ApiRequestError, number> => {
  return useScheduleMutation((version: number) => {
    return SchedulesAPI.discardDraft(divisionId, version);
  });
};

export const usePublishSchedule = (
  divisionId: string,
): UseMutationResult<DivisionSchedule, ApiRequestError, number> => {
  return useScheduleMutation((version: number) => {
    return SchedulesAPI.publishSchedule(divisionId, version);
  });
};

export const useCreateMatch = (
  divisionId: string,
): UseMutationResult<DivisionSchedule, ApiRequestError, CreateMatchInput> => {
  return useScheduleMutation((input: CreateMatchInput) => {
    return SchedulesAPI.createMatch(divisionId, input);
  });
};

export const useUpdateMatch = (
  key: ScheduleMatchKey,
): UseMutationResult<DivisionSchedule, ApiRequestError, UpdateMatchInput> => {
  return useScheduleMutation((input: UpdateMatchInput) => {
    return SchedulesAPI.updateMatch(key, input);
  });
};

export const useDeleteMatch = (
  key: ScheduleMatchKey,
): UseMutationResult<DivisionSchedule, ApiRequestError, DeleteMatchInput> => {
  return useScheduleMutation((input: DeleteMatchInput) => {
    return SchedulesAPI.deleteMatch(key, input);
  });
};
