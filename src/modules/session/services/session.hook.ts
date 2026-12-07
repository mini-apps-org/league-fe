import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import {
  keepPreviousData,
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { Division } from '@/modules/division';
import { LeagueAPI } from '@/modules/match';
import type { TeamOption } from '@/modules/team';
import type { ApiPage } from '@/shared/types/api';
import type { ApiRequestError } from '@/shared/utils/errors';

import { LeagueAdminAPI } from './session.api';
import type {
  AdminTeamMatch,
  AdminTeamMatchDetail,
  RosterEntry,
  TeamMatchFilters,
  VenueOption,
} from './session.type';
import type {
  CreateSessionInput,
  Session,
  SessionListParams,
  SessionPageRequest,
  SessionWeek,
  UpdateSessionInput,
} from './session.type';

// Keys nest so one prefix invalidates a whole family: every filtered list, or a session's
// detail together with its weeks and divisions.
export const leagueQueries = {
  allSessions: () => {
    return ['sessions'] as const;
  },

  sessionLists: () => {
    return [...leagueQueries.allSessions(), 'list'] as const;
  },

  sessions: (filters: SessionListParams) => {
    return queryOptions({
      queryKey: [...leagueQueries.sessionLists(), filters],
      queryFn: () => {
        return LeagueAdminAPI.fetchSessions(filters);
      },
    });
  },

  // Keys hash as JSON, which drops undefined: the first page's key is the same with or without
  // `cursor: undefined`, so it and the total it carries are shared by every page of a size.
  sessionPage: (filters: SessionListParams, page: SessionPageRequest) => {
    return queryOptions({
      queryKey: [...leagueQueries.sessionLists(), 'page', filters, page],
      queryFn: () => {
        return LeagueAdminAPI.fetchSessionPage(filters, page);
      },
      placeholderData: keepPreviousData,
    });
  },

  sessionDetail: (sessionId: string) => {
    return [...leagueQueries.allSessions(), 'detail', sessionId] as const;
  },

  session: (sessionId: string) => {
    return queryOptions({
      queryKey: leagueQueries.sessionDetail(sessionId),
      queryFn: () => {
        return LeagueAdminAPI.fetchSession(sessionId);
      },
    });
  },

  sessionWeeks: (sessionId: string) => {
    return queryOptions({
      queryKey: [...leagueQueries.sessionDetail(sessionId), 'weeks'],
      queryFn: () => {
        return LeagueAdminAPI.fetchSessionWeeks(sessionId);
      },
    });
  },

  divisions: (sessionId: string) => {
    return queryOptions({
      queryKey: [...leagueQueries.sessionDetail(sessionId), 'divisions'],
      queryFn: () => {
        return LeagueAdminAPI.fetchSessionDivisions(sessionId);
      },
    });
  },

  // Undefined until a division is picked in the match form.
  teams: (divisionId: string | undefined) => {
    return queryOptions({
      queryKey: ['divisions', divisionId, 'teams'],
      queryFn:
        divisionId === undefined
          ? skipToken
          : () => {
              return LeagueAPI.fetchTeams(divisionId);
            },
    });
  },

  roster: (teamId: string | undefined) => {
    return queryOptions({
      queryKey: ['teams', teamId, 'roster'],
      queryFn:
        teamId === undefined
          ? skipToken
          : () => {
              return LeagueAdminAPI.fetchRoster(teamId);
            },
    });
  },

  venues: () => {
    return queryOptions({
      queryKey: ['venues'],
      queryFn: () => {
        return LeagueAdminAPI.fetchVenues();
      },
    });
  },

  allTeamMatches: () => {
    return ['team-matches'] as const;
  },

  teamMatchLists: () => {
    return [...leagueQueries.allTeamMatches(), 'list'] as const;
  },

  teamMatches: (filters: TeamMatchFilters) => {
    return queryOptions({
      queryKey: [...leagueQueries.teamMatchLists(), filters],
      queryFn: () => {
        return LeagueAdminAPI.fetchTeamMatches(filters);
      },
    });
  },

  teamMatch: (teamMatchId: string) => {
    return queryOptions({
      queryKey: [...leagueQueries.allTeamMatches(), 'detail', teamMatchId],
      queryFn: () => {
        return LeagueAdminAPI.fetchTeamMatch(teamMatchId);
      },
    });
  },
};

export const useSessions = (filters: SessionListParams): UseQueryResult<Session[]> => {
  return useQuery(leagueQueries.sessions(filters));
};

export const useSessionPage = (
  filters: SessionListParams,
  page: SessionPageRequest,
): UseQueryResult<ApiPage<Session>> => {
  return useQuery(leagueQueries.sessionPage(filters, page));
};

export const useSession = (sessionId: string): UseQueryResult<Session> => {
  return useQuery(leagueQueries.session(sessionId));
};

export const useSessionWeeks = (sessionId: string): UseQueryResult<SessionWeek[]> => {
  return useQuery(leagueQueries.sessionWeeks(sessionId));
};

export const useSessionDivisions = (sessionId: string): UseQueryResult<Division[]> => {
  return useQuery(leagueQueries.divisions(sessionId));
};

export const useDivisionTeams = (divisionId: string | undefined): UseQueryResult<TeamOption[]> => {
  return useQuery(leagueQueries.teams(divisionId));
};

export const useTeamRoster = (teamId: string | undefined): UseQueryResult<RosterEntry[]> => {
  return useQuery(leagueQueries.roster(teamId));
};

export const useVenues = (): UseQueryResult<VenueOption[]> => {
  return useQuery(leagueQueries.venues());
};

export const useTeamMatches = (filters: TeamMatchFilters): UseQueryResult<AdminTeamMatch[]> => {
  return useQuery(leagueQueries.teamMatches(filters));
};

export const useAdminTeamMatch = (teamMatchId: string): UseQueryResult<AdminTeamMatchDetail> => {
  return useQuery(leagueQueries.teamMatch(teamMatchId));
};

export interface UpdateSessionVariables {
  sessionId: string;
  patch: UpdateSessionInput;
}

export const useCreateSession = (): UseMutationResult<
  Session,
  ApiRequestError,
  CreateSessionInput
> => {
  const queryClient = useQueryClient();

  return useMutation<Session, ApiRequestError, CreateSessionInput>({
    mutationFn: (input) => {
      return LeagueAdminAPI.createSession(input);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: leagueQueries.sessionLists() });
    },
  });
};

export const useUpdateSession = (): UseMutationResult<
  Session,
  ApiRequestError,
  UpdateSessionVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<Session, ApiRequestError, UpdateSessionVariables>({
    mutationFn: ({ sessionId, patch }) => {
      return LeagueAdminAPI.updateSession(sessionId, patch);
    },
    onSuccess: async (session) => {
      queryClient.setQueryData(leagueQueries.session(session.id).queryKey, session);
      await queryClient.invalidateQueries({ queryKey: leagueQueries.sessionLists() });
    },
  });
};

export const useDeleteSession = (): UseMutationResult<void, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiRequestError, string>({
    mutationFn: (sessionId) => {
      return LeagueAdminAPI.deleteSession(sessionId);
    },
    // A soft delete hides the session from every read, its matches included, so their cached
    // lists go stale too.
    onSuccess: async (_, sessionId) => {
      queryClient.removeQueries({ queryKey: leagueQueries.sessionDetail(sessionId) });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: leagueQueries.sessionLists() }),
        queryClient.invalidateQueries({ queryKey: leagueQueries.teamMatchLists() }),
      ]);
    },
  });
};
