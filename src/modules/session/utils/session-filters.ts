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

// The table's page sizes, in menu order. All are within league-be's 1-200.
export const SESSION_PAGE_SIZES = [10, 20, 50] as const;

export type SessionPageSize = (typeof SESSION_PAGE_SIZES)[number];

export const DEFAULT_SESSION_PAGE_SIZE: SessionPageSize = 10;

export const isSessionPageSize = (value: number): value is SessionPageSize => {
  return SESSION_PAGE_SIZES.some((size) => size === value);
};

const PAGE_SIZE_PARAM = 'limit';

// Same rule as the filters: an unknown size in a hand-edited URL falls back to the default.
export const parseSessionPageSize = (params: URLSearchParams): SessionPageSize => {
  const pageSize = Number(params.get(PAGE_SIZE_PARAM));

  return isSessionPageSize(pageSize) ? pageSize : DEFAULT_SESSION_PAGE_SIZE;
};

// The default size stays out of the URL, like the default sort.
export const writeSessionPageSize = (
  params: URLSearchParams,
  pageSize: SessionPageSize,
): URLSearchParams => {
  const next = new URLSearchParams(params);
  if (pageSize === DEFAULT_SESSION_PAGE_SIZE) {
    next.delete(PAGE_SIZE_PARAM);
  } else {
    next.set(PAGE_SIZE_PARAM, String(pageSize));
  }

  return next;
};

// Every session in the default order, for the stats, the nav badge, the year options and the
// form's checks. The table loads its own pages.
export const ALL_SESSIONS: SessionListParams = { sort: DEFAULT_SESSION_SORT };

const PARAM = {
  q: 'q',
  session_type: 'type',
  session_year: 'year',
  status: 'status',
  sort: 'sort',
} as const;

const pickAllowed = <T extends string>(
  value: string | null,
  allowed: readonly T[],
): T | undefined => {
  return allowed.find((candidate) => candidate === value);
};

const parseYear = (value: string | null): number | undefined => {
  if (value === null || !/^\d{4}$/.test(value)) {
    return undefined;
  }

  return Number(value);
};

// A hand-edited URL must not reach the API as an invalid filter, so unknown values are dropped.
export const parseSessionFilters = (params: URLSearchParams): SessionListParams => {
  const q = params.get(PARAM.q)?.trim();

  return {
    q: q === '' ? undefined : q,
    session_type: pickAllowed(params.get(PARAM.session_type), SESSION_TYPES),
    session_year: parseYear(params.get(PARAM.session_year)),
    status: pickAllowed(params.get(PARAM.status), SESSION_STATUSES),
    sort: pickAllowed(params.get(PARAM.sort), SESSION_SORTS) ?? DEFAULT_SESSION_SORT,
  };
};

// Leaves params this screen does not own untouched, and keeps the default sort out of the URL.
export const writeSessionFilters = (
  params: URLSearchParams,
  changes: Partial<SessionListParams>,
): URLSearchParams => {
  const next = new URLSearchParams(params);
  const merged = { ...parseSessionFilters(params), ...changes };
  const values: Record<keyof typeof PARAM, string | undefined> = {
    q: merged.q,
    session_type: merged.session_type,
    session_year: merged.session_year === undefined ? undefined : String(merged.session_year),
    status: merged.status,
    sort: merged.sort === DEFAULT_SESSION_SORT ? undefined : merged.sort,
  };

  (Object.keys(PARAM) as (keyof typeof PARAM)[]).forEach((key) => {
    const value = values[key];
    if (value === undefined || value === '') {
      next.delete(PARAM[key]);
    } else {
      next.set(PARAM[key], value);
    }
  });

  return next;
};

// Sort is a view choice, not a filter: an empty list under a non-default sort is still "no
// sessions at all".
export const hasSessionFilters = (filters: SessionListParams): boolean => {
  return (
    filters.q !== undefined ||
    filters.session_type !== undefined ||
    filters.session_year !== undefined ||
    filters.status !== undefined
  );
};

export const getSessionYears = (sessions: readonly { session_year: number }[]): number[] => {
  return [...new Set(sessions.map((session) => session.session_year))].sort((a, b) => b - a);
};

// The table columns that sort, by the API field they sort on.
export type SessionSortColumn = 'name' | 'session_year' | 'starts_on';

export const getColumnSortDirection = (
  sort: SessionSortOption,
  column: SessionSortColumn,
): 'ascending' | 'descending' | undefined => {
  if (sort.replace(/^-/, '') !== column) {
    return undefined;
  }

  return sort.startsWith('-') ? 'descending' : 'ascending';
};

// A click on the sorted column flips it. Another column starts where people expect: names
// A–Z, years and dates newest first.
export const getNextColumnSort = (
  sort: SessionSortOption,
  column: SessionSortColumn,
): SessionSortOption => {
  const direction = getColumnSortDirection(sort, column);
  if (direction === 'ascending') {
    return `-${column}`;
  }
  if (direction === 'descending') {
    return column;
  }

  return column === 'name' ? 'name' : `-${column}`;
};
