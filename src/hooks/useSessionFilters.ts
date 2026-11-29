import { useSearchParams } from 'react-router';

import { parseSessionFilters, writeSessionFilters } from '@/lib/session-filters';
import type { SessionListParams } from '@/types/sessions';

export interface SessionFiltersState {
  filters: SessionListParams;
  updateFilters: (changes: Partial<SessionListParams>) => void;
  clearFilters: () => void;
}

// The URL is the source of truth, so a filtered list can be shared and survives Back.
export const useSessionFilters = (): SessionFiltersState => {
  const [searchParams, setSearchParams] = useSearchParams();

  const updateFilters = (changes: Partial<SessionListParams>): void => {
    setSearchParams(
      (current) => {
        return writeSessionFilters(current, changes);
      },
      { replace: true },
    );
  };

  const clearFilters = (): void => {
    updateFilters({
      q: undefined,
      session_type: undefined,
      session_year: undefined,
      status: undefined,
    });
  };

  return { filters: parseSessionFilters(searchParams), updateFilters, clearFilters };
};
