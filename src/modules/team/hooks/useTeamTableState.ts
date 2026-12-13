import { z } from 'zod';

import { type TableState, useTableState } from '@/shared/components/data-table';

import type { TeamListParams, TeamSort } from '../services/team.type';

export const TEAM_SORTS = [
  'team_code',
  '-team_code',
  'name',
  '-name',
  '-created_at',
  'created_at',
] as const satisfies TeamSort[];

export type TeamSortOption = (typeof TEAM_SORTS)[number];

const OPTIONAL_ID = z.string().optional().catch(undefined);

const TEAM_FILTERS = z.object({ division_id: OPTIONAL_ID, venue_id: OPTIONAL_ID });

// On a division's page the division is the page's own, so it is not a filter.
const DIVISION_TEAM_FILTERS = z.object({ venue_id: OPTIONAL_ID });

export type TeamFilters = z.infer<typeof TEAM_FILTERS>;

export type TeamTableState = TableState<TeamFilters, TeamSortOption>;

export const useTeamTableState = (fixedDivisionId?: string): TeamTableState => {
  return useTableState({
    filters: fixedDivisionId === undefined ? TEAM_FILTERS : DIVISION_TEAM_FILTERS,
    sorts: TEAM_SORTS,
    defaultSort: 'team_code',
    pagination: 'infinite',
  });
};

export const getTeamListParams = (
  state: TeamTableState,
  fixedDivisionId?: string,
): Required<TeamListParams> => {
  const { q, filters, sort, pageSize } = state.params;

  return {
    q,
    division_id: fixedDivisionId ?? filters.division_id ?? '',
    venue_id: filters.venue_id ?? '',
    sort,
    limit: pageSize,
  };
};
