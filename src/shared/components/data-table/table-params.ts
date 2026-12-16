import type { z } from 'zod';

import { DEFAULT_PAGE_SIZE, parsePageSize } from '@/shared/utils/paging';

// A list's filters, keyed by their URL param name. Empty means "not filtered".
export type TableFilters = Record<string, string | undefined>;

export interface TableParamsConfig<F extends TableFilters, S extends string> {
  // Each field must end in `.optional().catch(undefined)`, so a hand-edited URL never throws.
  filters: z.ZodType<F>;
  sorts: readonly S[];
  defaultSort: S;
}

export interface TableParams<F extends TableFilters, S extends string> {
  q: string;
  filters: F;
  sort: S;
  pageSize: number;
}

const SEARCH_PARAM = 'q';
const SORT_PARAM = 'sort';
const PAGE_SIZE_PARAM = 'limit';

const parseSort = <S extends string>(
  raw: string | null,
  config: { sorts: readonly S[]; defaultSort: S },
): S => {
  const sort = config.sorts.find((option) => option === raw);

  return sort ?? config.defaultSort;
};

export const readTableParams = <F extends TableFilters, S extends string>(
  searchParams: URLSearchParams,
  config: TableParamsConfig<F, S>,
): TableParams<F, S> => {
  return {
    q: searchParams.get(SEARCH_PARAM) ?? '',
    filters: config.filters.parse(Object.fromEntries(searchParams)),
    sort: parseSort(searchParams.get(SORT_PARAM), config),
    pageSize: parsePageSize(searchParams.get(PAGE_SIZE_PARAM)),
  };
};

const writeParam = (params: URLSearchParams, name: string, value: string | undefined): void => {
  if (value === undefined || value === '') {
    params.delete(name);

    return;
  }

  params.set(name, value);
};

export const writeSearch = (current: URLSearchParams, q: string): URLSearchParams => {
  const next = new URLSearchParams(current);
  writeParam(next, SEARCH_PARAM, q.trim());

  return next;
};

export const writeFilters = (current: URLSearchParams, changes: TableFilters): URLSearchParams => {
  const next = new URLSearchParams(current);
  Object.entries(changes).forEach(([name, value]) => {
    writeParam(next, name, value);
  });

  return next;
};

// The default sort and page size stay out of the URL, so a plain link stays plain.
export const writeSort = <S extends string>(
  current: URLSearchParams,
  sort: S,
  defaultSort: S,
): URLSearchParams => {
  const next = new URLSearchParams(current);
  writeParam(next, SORT_PARAM, sort === defaultSort ? undefined : sort);

  return next;
};

export const writePageSize = (current: URLSearchParams, pageSize: number): URLSearchParams => {
  const next = new URLSearchParams(current);
  writeParam(next, PAGE_SIZE_PARAM, pageSize === DEFAULT_PAGE_SIZE ? undefined : String(pageSize));

  return next;
};

export const hasActiveFilters = (params: { q: string; filters: TableFilters }): boolean => {
  if (params.q !== '') {
    return true;
  }

  return Object.values(params.filters).some((value) => value !== undefined && value !== '');
};
