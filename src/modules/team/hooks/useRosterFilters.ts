import { useSearchParams } from 'react-router';

import { parseRosterSort, type RosterSortOption } from '../utils/roster-sort';

export type RosterFilterName = 'q' | 'sort';

export interface RosterFilters {
  query: string;
  sort: RosterSortOption;
  setFilter: (name: RosterFilterName, value: string) => void;
}

// The roster's search and sort live in the URL beside the division, so back, refresh and a
// shared link keep them.
export const useRosterFilters = (): RosterFilters => {
  const [searchParams, setSearchParams] = useSearchParams();

  const setFilter = (name: RosterFilterName, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        if (value === '') {
          next.delete(name);
        } else {
          next.set(name, value);
        }

        return next;
      },
      { replace: true },
    );
  };

  return {
    query: searchParams.get('q') ?? '',
    sort: parseRosterSort(searchParams.get('sort')),
    setFilter,
  };
};
