import { z } from 'zod';

import { type TableState, useTableState } from '@/shared/components/data-table';

import type { SessionListParams } from '../services/session.type';
import {
  DEFAULT_SESSION_SORT,
  SESSION_SORTS,
  SESSION_STATUSES,
  SESSION_TYPES,
  type SessionSortOption,
} from '../utils/session-filters';

// URL names kept from the old screen, so saved links still filter the same way.
const SESSION_FILTERS = z.object({
  type: z.enum(SESSION_TYPES).optional().catch(undefined),
  year: z
    .string()
    .regex(/^\d{4}$/)
    .optional()
    .catch(undefined),
  status: z.enum(SESSION_STATUSES).optional().catch(undefined),
});

export type SessionFilters = z.infer<typeof SESSION_FILTERS>;

export type SessionTableState = TableState<SessionFilters, SessionSortOption>;

export const useSessionTableState = (): SessionTableState => {
  return useTableState({
    filters: SESSION_FILTERS,
    sorts: SESSION_SORTS,
    defaultSort: DEFAULT_SESSION_SORT,
    pagination: 'paged',
  });
};

export const getSessionListParams = (state: SessionTableState): SessionListParams => {
  const { q, filters, sort } = state.params;

  return {
    q: q === '' ? undefined : q,
    session_type: filters.type,
    session_year: filters.year === undefined ? undefined : Number(filters.year),
    status: filters.status,
    sort,
  };
};
