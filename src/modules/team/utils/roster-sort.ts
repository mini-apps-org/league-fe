import { getNextSort } from '@/shared/utils/sort';

import type { RosterSort, RosterSortField } from '../services/team.type';

export const DEFAULT_ROSTER_SORT: RosterSort = 'joined_at';

// What the Sort control offers, in its order. member_id is sortable in league-be but has no
// column of its own on screen, so it is left out.
export const ROSTER_SORTS = [
  'joined_at',
  '-joined_at',
  'full_name',
  '-full_name',
  '-skill_level',
  'skill_level',
  '-total_points',
  'total_points',
  '-matches_played',
  'matches_played',
  '-matches_won',
  'matches_won',
] as const satisfies RosterSort[];

export type RosterSortOption = (typeof ROSTER_SORTS)[number];

// A first click on a column sorts the way people read it: names and join dates from the
// top, counts with the highest first.
const FIRST_CLICK_DESCENDING: ReadonlySet<RosterSortField> = new Set([
  'skill_level',
  'matches_played',
  'matches_won',
  'total_points',
]);

// `?sort=` is untrusted: anything not offered falls back to the default.
export const parseRosterSort = (raw: string | null): RosterSortOption => {
  return ROSTER_SORTS.find((sort) => sort === raw) ?? DEFAULT_ROSTER_SORT;
};

export const getNextRosterSort = (sort: RosterSort, field: RosterSortField): RosterSortOption => {
  return parseRosterSort(getNextSort(sort, field, FIRST_CLICK_DESCENDING));
};
