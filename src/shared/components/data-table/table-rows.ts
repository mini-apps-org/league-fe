import type { InfiniteData, UseInfiniteQueryResult, UseQueryResult } from '@tanstack/react-query';

import type { ApiPage } from '@/shared/types/api';

import type { TableRows } from './types';

// Rows already on screen stay there when a later request fails; the error shows beside them.
const getRequestState = (query: UseQueryResult | UseInfiniteQueryResult) => {
  return {
    status: query.isError && query.data === undefined ? 'error' : query.status,
    error: query.error,
    isRefetching: query.isFetching && !query.isPending,
  } as const;
};

export const getInfiniteRows = <T>(
  query: UseInfiniteQueryResult<InfiniteData<ApiPage<T>>>,
): TableRows<T> => {
  const pages = query.data?.pages ?? [];
  const lastPage = pages.at(-1);

  return {
    ...getRequestState(query),
    rows: pages.flatMap((page) => page.data),
    total: pages[0]?.metadata.total,
    isRefetching: query.isFetching && !query.isPending && !query.isFetchingNextPage,
    isLoadingMore: query.isFetchingNextPage,
    nextCursor: query.isFetchNextPageError ? undefined : lastPage?.metadata.next_cursor,
    refetch: async () => {
      if (query.isFetchNextPageError) {
        await query.fetchNextPage();

        return;
      }

      await query.refetch();
    },
    loadMore: async () => {
      await query.fetchNextPage();
    },
  };
};

// league-be sends the total with the first page only, so pass that page's query too.
export const getPagedRows = <T>(
  query: UseQueryResult<ApiPage<T>>,
  firstPageQuery?: UseQueryResult<ApiPage<T>>,
): TableRows<T> => {
  return {
    ...getRequestState(query),
    rows: query.data?.data ?? [],
    total: query.data?.metadata.total ?? firstPageQuery?.data?.metadata.total,
    isLoadingMore: false,
    nextCursor: query.data?.metadata.next_cursor,
    refetch: async () => {
      await query.refetch();
    },
    loadMore: () => {
      return Promise.resolve();
    },
  };
};
