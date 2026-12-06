import { useSearchParams } from 'react-router';

import { parsePageSize } from '@/shared/utils/paging';

import type { PlayerListParams } from '../services/player.type';
import {
  parseFeeFilter,
  parsePlayerSort,
  parseSkillLevelFilter,
  parseTeamStatusFilter,
  type PlayerSortOption,
} from '../utils/player-filters';

export type PlayerFilterName = 'q' | 'skill_level' | 'is_paid' | 'team_status' | 'sort' | 'limit';

export type PlayerFilterParams = Required<PlayerListParams> & { sort: PlayerSortOption };

export interface PlayerFilters {
  params: PlayerFilterParams;
  // A search or filter narrows the list, so an empty result means "no matches", not "no players".
  hasFilters: boolean;
  setFilter: (name: PlayerFilterName, value: string) => void;
  // One history entry for the mobile sheet's Apply, which changes several at once.
  setFilters: (values: Partial<Record<PlayerFilterName, string>>) => void;
  clearFilters: () => void;
}

const CLEARED_FILTERS: PlayerFilterName[] = ['q', 'skill_level', 'is_paid', 'team_status'];

// The Players list's filters live in the URL, so back, refresh and a shared link keep them.
export const usePlayerFilters = (): PlayerFilters => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params: PlayerFilterParams = {
    q: searchParams.get('q') ?? '',
    skill_level: parseSkillLevelFilter(searchParams.get('skill_level')),
    is_paid: parseFeeFilter(searchParams.get('is_paid')),
    team_status: parseTeamStatusFilter(searchParams.get('team_status')),
    sort: parsePlayerSort(searchParams.get('sort')),
    limit: parsePageSize(searchParams.get('limit')),
  };

  const setFilters = (values: Partial<Record<PlayerFilterName, string>>) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        Object.entries(values).forEach(([name, value]) => {
          if (value === undefined || value === '') {
            next.delete(name);
          } else {
            next.set(name, value);
          }
        });

        return next;
      },
      { replace: true },
    );
  };

  const setFilter = (name: PlayerFilterName, value: string) => {
    setFilters({ [name]: value });
  };

  const clearFilters = () => {
    setFilters(Object.fromEntries(CLEARED_FILTERS.map((name) => [name, ''])));
  };

  return {
    params,
    hasFilters:
      params.q !== '' ||
      params.skill_level !== '' ||
      params.is_paid !== '' ||
      params.team_status !== '',
    setFilter,
    setFilters,
    clearFilters,
  };
};
