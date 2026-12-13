import type {
  SessionListParams,
  SessionSort,
  SessionStatus,
  SessionType,
} from '../services/session.type';

export const SESSION_TYPES: readonly SessionType[] = ['SPRING', 'SUMMER', 'FALL'];

export const SESSION_STATUSES: readonly SessionStatus[] = [
  'DRAFT',
  'IN_PROGRESS',
  'COMPLETE',
  'CANCELLED',
];

// The sorts the screen offers, in menu order.
export const SESSION_SORTS = [
  '-starts_on',
  'starts_on',
  'name',
  '-name',
  '-session_year',
  'session_year',
] as const satisfies readonly SessionSort[];

export type SessionSortOption = (typeof SESSION_SORTS)[number];

export const DEFAULT_SESSION_SORT: SessionSortOption = '-starts_on';

// Every session in the default order, for the stats, the nav badge, the year options and the
// form's checks. The table loads its own pages.
export const ALL_SESSIONS: SessionListParams = { sort: DEFAULT_SESSION_SORT };

export const getSessionYears = (sessions: readonly { session_year: number }[]): number[] => {
  return [...new Set(sessions.map((session) => session.session_year))].sort((a, b) => b - a);
};
