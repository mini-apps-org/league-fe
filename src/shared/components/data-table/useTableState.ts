import { useState } from 'react';
import { useSearchParams } from 'react-router';

import {
  hasActiveFilters,
  readTableParams,
  type TableFilters,
  type TableParams,
  type TableParamsConfig,
  writeFilters,
  writePageSize,
  writeSearch,
  writeSort,
} from './table-params';
import type { PaginationMode } from './types';

interface TableStateConfig<F extends TableFilters, S extends string> extends TableParamsConfig<
  F,
  S
> {
  pagination: PaginationMode;
}

export interface TablePaging {
  mode: PaginationMode;
  cursor: string | undefined;
  pageIndex: number;
  listKey: string;
  goToNextPage: (nextCursor: string) => void;
  goToPreviousPage: () => void;
  goToFirstPage: () => void;
}

export interface TableState<F extends TableFilters = TableFilters, S extends string = string> {
  params: TableParams<F, S>;
  defaultSort: S;
  sorts: readonly S[];
  hasFilters: boolean;
  paging: TablePaging;
  setSearch(q: string): void;
  setFilters(changes: Partial<F>): void;
  setSort(sort: S): void;
  setPageSize(pageSize: number): void;
  clearFilters(): void;
}

interface CursorStack {
  listKey: string;
  cursors: string[];
}

export const useTableState = <F extends TableFilters, S extends string>(
  config: TableStateConfig<F, S>,
): TableState<F, S> => {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = readTableParams(searchParams, config);
  const listKey = JSON.stringify(params);
  const [stack, setStack] = useState<CursorStack>({ listKey, cursors: [] });
  const cursors = stack.listKey === listKey ? stack.cursors : [];

  const updateSearchParams = (write: (current: URLSearchParams) => URLSearchParams): void => {
    setSearchParams(write, { replace: true });
  };

  const clearFilters = (): void => {
    const cleared = Object.fromEntries(
      Object.keys(params.filters).map((name) => [name, undefined]),
    );
    updateSearchParams((current) => {
      return writeFilters(writeSearch(current, ''), cleared);
    });
  };

  return {
    params,
    defaultSort: config.defaultSort,
    sorts: config.sorts,
    hasFilters: hasActiveFilters(params),
    paging: {
      mode: config.pagination,
      cursor: cursors.at(-1),
      pageIndex: cursors.length,
      listKey,
      goToNextPage: (nextCursor) => {
        setStack({ listKey, cursors: [...cursors, nextCursor] });
      },
      goToPreviousPage: () => {
        setStack({ listKey, cursors: cursors.slice(0, -1) });
      },
      goToFirstPage: () => {
        setStack({ listKey, cursors: [] });
      },
    },
    setSearch: (q) => {
      updateSearchParams((current) => {
        return writeSearch(current, q);
      });
    },
    setFilters: (changes) => {
      updateSearchParams((current) => {
        return writeFilters(current, changes);
      });
    },
    setSort: (sort) => {
      updateSearchParams((current) => {
        return writeSort(current, sort, config.defaultSort);
      });
    },
    setPageSize: (pageSize) => {
      updateSearchParams((current) => {
        return writePageSize(current, pageSize);
      });
    },
    clearFilters,
  };
};
