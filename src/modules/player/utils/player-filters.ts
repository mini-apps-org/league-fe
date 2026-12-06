import { getNextSort } from '@/shared/utils/sort';

import type {
  PlayerListParams,
  PlayerSort,
  PlayerSortField,
  PlayerTeamStatus,
} from '../services/player.type';
import { MAX_SKILL_LEVEL, MIN_SKILL_LEVEL } from '../services/player.type';

export const DEFAULT_PLAYER_SORT: PlayerSort = 'full_name';

export const PLAYER_SORTS = [
  'full_name',
  '-full_name',
  '-skill_level',
  'skill_level',
  'member_id',
  '-member_id',
  '-created_at',
  'created_at',
] as const satisfies PlayerSort[];

export type PlayerSortOption = (typeof PLAYER_SORTS)[number];

export const SKILL_LEVELS: readonly number[] = Array.from(
  { length: MAX_SKILL_LEVEL - MIN_SKILL_LEVEL + 1 },
  (_, index) => {
    return MIN_SKILL_LEVEL + index;
  },
);

export const FEE_FILTERS = ['true', 'false'] as const;
export type FeeFilter = (typeof FEE_FILTERS)[number];

export const TEAM_STATUS_FILTERS = ['on_team', 'free_agent'] as const satisfies PlayerTeamStatus[];

// The filter groups a chip or the badge counts; search and sort are not filters.
export const PLAYER_FILTER_GROUPS = ['skill_level', 'is_paid', 'team_status'] as const;
export type PlayerFilterGroup = (typeof PLAYER_FILTER_GROUPS)[number];

// The values each filter group offers, besides "any" ('').
export const PLAYER_FILTER_OPTIONS: Record<PlayerFilterGroup, readonly string[]> = {
  skill_level: SKILL_LEVELS.map(String),
  is_paid: FEE_FILTERS,
  team_status: TEAM_STATUS_FILTERS,
};

// Every value below comes from an untrusted URL: anything unknown means "no filter".
export const parsePlayerSort = (raw: string | null): PlayerSortOption => {
  return PLAYER_SORTS.find((sort) => sort === raw) ?? DEFAULT_PLAYER_SORT;
};

export const parseSkillLevelFilter = (raw: string | null): string => {
  return SKILL_LEVELS.some((level) => String(level) === raw) ? (raw ?? '') : '';
};

export const parseFeeFilter = (raw: string | null): '' | FeeFilter => {
  return FEE_FILTERS.find((value) => value === raw) ?? '';
};

export const parseTeamStatusFilter = (raw: string | null): '' | PlayerTeamStatus => {
  return TEAM_STATUS_FILTERS.find((value) => value === raw) ?? '';
};

// Names A–Z and member IDs from the top; skill and "added" with the highest or newest first.
const FIRST_CLICK_DESCENDING: ReadonlySet<PlayerSortField> = new Set(['skill_level', 'created_at']);

export const getNextPlayerSort = (sort: PlayerSort, field: PlayerSortField): PlayerSortOption => {
  return parsePlayerSort(getNextSort(sort, field, FIRST_CLICK_DESCENDING));
};

export const countActiveFilters = (params: PlayerListParams): number => {
  return PLAYER_FILTER_GROUPS.filter((group) => (params[group] ?? '') !== '').length;
};
