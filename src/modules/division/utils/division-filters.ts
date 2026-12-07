import type { Session } from '@/modules/session';
import { getNextSort, type SortValue } from '@/shared/utils/sort';

import type { Division, DivisionStatus, PlayDay } from '../services/division.type';

// A session holds a handful of divisions, so the list asks for all of them in one page and
// searches, filters and sorts on the client. 200 is league-be's page-size maximum.
export const SESSION_DIVISIONS_LIMIT = 200;

export const PLAY_DAYS = [1, 2, 3, 4, 5, 6, 7] as const satisfies readonly PlayDay[];

export const DIVISION_STATUSES = [
  'DRAFT',
  'OPEN',
  'IN_PLAY',
  'COMPLETED',
] as const satisfies readonly DivisionStatus[];

// The formats the canvas offers. league-be stores a free string, so a division may hold another.
export const DIVISION_FORMATS = ['8-ball', '9-ball', '10-ball'] as const;
export type DivisionFormat = (typeof DIVISION_FORMATS)[number];

// The Night filter's values: an ISO weekday, or 'none' for divisions with no night set yet.
export const NIGHT_FILTERS = [...PLAY_DAYS.map(String), 'none'] as const;

export type DivisionSortField = 'play_day' | 'name' | 'team_count' | 'status';
export type DivisionSort = SortValue<DivisionSortField>;

export const DIVISION_SORTS = [
  'play_day',
  '-play_day',
  'name',
  '-name',
  '-team_count',
  'team_count',
  'status',
  '-status',
] as const satisfies readonly DivisionSort[];

export type DivisionSortOption = (typeof DIVISION_SORTS)[number];

export const DEFAULT_DIVISION_SORT: DivisionSortOption = 'play_day';

// The filter groups a select or the sheet offers; search and sort are not filters.
export const DIVISION_FILTER_GROUPS = ['format', 'play_day', 'status'] as const;
export type DivisionFilterGroup = (typeof DIVISION_FILTER_GROUPS)[number];

// The values each filter group offers, besides "any" ('').
export const DIVISION_FILTER_OPTIONS: Record<DivisionFilterGroup, readonly string[]> = {
  format: DIVISION_FORMATS,
  play_day: NIGHT_FILTERS,
  status: DIVISION_STATUSES,
};

export interface DivisionFilterParams {
  session_id: string;
  q: string;
  format: string;
  play_day: string;
  status: string;
  sort: DivisionSortOption;
}

// Every value below comes from an untrusted URL: anything unknown means "no filter".
const pickAllowed = (raw: string | null, allowed: readonly string[]): string => {
  return allowed.find((value) => value === raw) ?? '';
};

export const parseDivisionFilter = (group: DivisionFilterGroup, raw: string | null): string => {
  return pickAllowed(raw, DIVISION_FILTER_OPTIONS[group]);
};

export const parseDivisionSort = (raw: string | null): DivisionSortOption => {
  return DIVISION_SORTS.find((sort) => sort === raw) ?? DEFAULT_DIVISION_SORT;
};

// The session in the URL when it is one we know, else the one in progress, else the newest.
// `sessions` arrive newest first (ALL_SESSIONS sorts by -starts_on).
export const getSelectedSessionId = (
  sessions: readonly Session[],
  requestedId: string | null,
): string => {
  if (sessions.some((session) => session.id === requestedId)) {
    return requestedId ?? '';
  }

  const inProgress = sessions.find((session) => session.status === 'IN_PROGRESS');

  return inProgress?.id ?? sessions[0]?.id ?? '';
};

export const isDivisionFormat = (format: string): format is DivisionFormat => {
  return DIVISION_FORMATS.some((known) => known === format);
};

export const hasDivisionFilters = (params: DivisionFilterParams): boolean => {
  return params.q.trim() !== '' || DIVISION_FILTER_GROUPS.some((group) => params[group] !== '');
};

export const countActiveDivisionFilters = (params: DivisionFilterParams): number => {
  return DIVISION_FILTER_GROUPS.filter((group) => params[group] !== '').length;
};

const matchesNight = (division: Division, night: string): boolean => {
  if (night === '') {
    return true;
  }

  if (night === 'none') {
    return division.play_day === null;
  }

  return String(division.play_day) === night;
};

const matchesDivision = (division: Division, params: DivisionFilterParams): boolean => {
  const query = params.q.trim().toLocaleLowerCase();

  return (
    division.name.toLocaleLowerCase().includes(query) &&
    (params.format === '' || division.format === params.format) &&
    (params.status === '' || division.status === params.status) &&
    matchesNight(division, params.play_day)
  );
};

// Divisions with no night sort after Sunday, whichever way the column is sorted.
const NO_NIGHT_RANK = 8;

const getNightRank = (division: Division): number => {
  return division.play_day ?? NO_NIGHT_RANK;
};

const compareByName = (a: Division, b: Division): number => {
  return a.name.localeCompare(b.name, undefined, { numeric: true });
};

// "HH:MM" compares correctly as text; a missing time goes last.
const compareByNight = (a: Division, b: Division): number => {
  return (
    getNightRank(a) - getNightRank(b) || (a.start_time ?? '~').localeCompare(b.start_time ?? '~')
  );
};

const COMPARE_BY_FIELD: Record<DivisionSortField, (a: Division, b: Division) => number> = {
  play_day: compareByNight,
  name: compareByName,
  team_count: (a, b) => {
    return a.team_count - b.team_count;
  },
  status: (a, b) => {
    return DIVISION_STATUSES.indexOf(a.status) - DIVISION_STATUSES.indexOf(b.status);
  },
};

// The rows the table shows: the session's divisions narrowed by search and filters, in the
// chosen order, ties broken by name.
export const getVisibleDivisions = (
  divisions: readonly Division[],
  params: DivisionFilterParams,
): Division[] => {
  const isDescending = params.sort.startsWith('-');
  const field = params.sort.replace(/^-/, '') as DivisionSortField;
  const compare = COMPARE_BY_FIELD[field];

  return divisions
    .filter((division) => matchesDivision(division, params))
    .sort((a, b) => (isDescending ? compare(b, a) : compare(a, b)) || compareByName(a, b));
};

// Night A–Z means Monday first; teams start with the fullest division.
const FIRST_CLICK_DESCENDING: ReadonlySet<DivisionSortField> = new Set(['team_count']);

export const getNextDivisionSort = (
  sort: DivisionSortOption,
  field: DivisionSortField,
): DivisionSortOption => {
  return parseDivisionSort(getNextSort(sort, field, FIRST_CLICK_DESCENDING));
};
