import type { InfiniteData, UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { leagueQueries } from '@/queries/league';
import { teamQueries } from '@/queries/teams';
import type { ApiPage } from '@/types/api';
import type { VenueOption } from '@/types/league';
import type {
  RosterConfirmation,
  RosterEvent,
  RosterListParams,
  RosterPlayer,
  Team,
  TeamListParams,
} from '@/types/teams';

export const useTeams = (
  params: TeamListParams,
): UseInfiniteQueryResult<InfiniteData<ApiPage<Team>>> => {
  return useInfiniteQuery(teamQueries.list(params));
};

export const useTeam = (teamId: string): UseQueryResult<Team> => {
  return useQuery(teamQueries.detail(teamId));
};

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

export const useVenueOptions = (): UseQueryResult<VenueOption[]> => {
  return useQuery(leagueQueries.venues());
};
