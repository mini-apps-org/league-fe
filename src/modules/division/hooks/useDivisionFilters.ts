import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

import type { Session } from '@/modules/session';

import {
  DIVISION_FILTER_GROUPS,
  type DivisionFilterParams,
  getSelectedSessionId,
  hasDivisionFilters,
  parseDivisionFilter,
  parseDivisionSort,
} from '../utils/division-filters';

export type DivisionFilterName = 'q' | 'format' | 'play_day' | 'status' | 'sort';

export interface DivisionFilters {
  params: DivisionFilterParams;
  // A search or filter narrows the list, so an empty result means "no matches", not "no
  // divisions in this session".
  hasFilters: boolean;
  setFilter: (name: DivisionFilterName, value: string) => void;
  // One history entry for the mobile sheet's Apply, which changes several at once.
  setFilters: (values: Partial<Record<DivisionFilterName, string>>) => void;
  // A new history entry, so Back returns to the previous session.
  setSessionId: (sessionId: string) => void;
  clearFilters: () => void;
}

const CLEARED_FILTERS: DivisionFilterName[] = ['q', ...DIVISION_FILTER_GROUPS];

// The Divisions list's session, filters and sort live in the URL, so back, refresh and a shared
// link keep them. Without a session in the URL, the one in progress (else the newest) is written
// there once the sessions load.
export const useDivisionFilters = (sessions: readonly Session[] | undefined): DivisionFilters => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSessionId = searchParams.get('session_id');
  const sessionId = getSelectedSessionId(sessions ?? [], requestedSessionId);

  useEffect(() => {
    if (sessionId === '' || sessionId === requestedSessionId) {
      return;
    }

    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.set('session_id', sessionId);

        return next;
      },
      { replace: true },
    );
  }, [sessionId, requestedSessionId, setSearchParams]);

  const params: DivisionFilterParams = {
    session_id: sessionId,
    q: searchParams.get('q') ?? '',
    format: parseDivisionFilter('format', searchParams.get('format')),
    play_day: parseDivisionFilter('play_day', searchParams.get('play_day')),
    status: parseDivisionFilter('status', searchParams.get('status')),
    sort: parseDivisionSort(searchParams.get('sort')),
  };

  const setFilters = (values: Partial<Record<DivisionFilterName, string>>) => {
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

  const setFilter = (name: DivisionFilterName, value: string) => {
    setFilters({ [name]: value });
  };

  const setSessionId = (nextSessionId: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('session_id', nextSessionId);

      return next;
    });
  };

  const clearFilters = () => {
    setFilters(Object.fromEntries(CLEARED_FILTERS.map((name) => [name, ''])));
  };

  return {
    params,
    hasFilters: hasDivisionFilters(params),
    setFilter,
    setFilters,
    setSessionId,
    clearFilters,
  };
};
