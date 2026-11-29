import type { UseQueryResult } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';

import { leagueQueries } from '@/queries/league';
import type { ApiPage } from '@/types/api';
import type {
  AdminTeamMatch,
  AdminTeamMatchDetail,
  Division,
  RosterEntry,
  TeamMatchFilters,
  TeamOption,
  VenueOption,
} from '@/types/league';
import type { Session, SessionListParams, SessionPageRequest, SessionWeek } from '@/types/sessions';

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
