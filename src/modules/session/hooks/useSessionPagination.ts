import { useState } from 'react';
import { useSearchParams } from 'react-router';

import type { SessionListParams } from '../services/session.type';
import {
  parseSessionPageSize,
  type SessionPageSize,
  writeSessionPageSize,
} from '../utils/session-filters';

export interface SessionPagination {
  // undefined on the first page.
  cursor: string | undefined;
  pageSize: SessionPageSize;
  // Zero-based.
  pageIndex: number;
  hasPreviousPage: boolean;
  goToNextPage: (nextCursor: string) => void;
  goToPreviousPage: () => void;
  goToFirstPage: () => void;
  changePageSize: (pageSize: SessionPageSize) => void;
}

interface CursorStack {
  stackKey: string;
  cursors: string[];
}

// league-be pages by cursor, so the way back is the cursors used to get here. They belong to
// one set of filters, sort and page size: a change to any of them returns to the first page
// instead of reusing a cursor from another ordering or a page of another length. The page size
// is in the URL; the cursors are not, since Previous needs the whole stack of them.
export const useSessionPagination = (filters: SessionListParams): SessionPagination => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageSize = parseSessionPageSize(searchParams);
  const stackKey = JSON.stringify({ filters, pageSize });
  const [stack, setStack] = useState<CursorStack>({ stackKey, cursors: [] });
  const cursors = stack.stackKey === stackKey ? stack.cursors : [];

  const goToNextPage = (nextCursor: string): void => {
    setStack({ stackKey, cursors: [...cursors, nextCursor] });
  };

  const goToPreviousPage = (): void => {
    setStack({ stackKey, cursors: cursors.slice(0, -1) });
  };

  const goToFirstPage = (): void => {
    setStack({ stackKey, cursors: [] });
  };

  const changePageSize = (nextPageSize: SessionPageSize): void => {
    setSearchParams(
      (current) => {
        return writeSessionPageSize(current, nextPageSize);
      },
      { replace: true },
    );
  };

  return {
    cursor: cursors.at(-1),
    pageSize,
    pageIndex: cursors.length,
    hasPreviousPage: cursors.length > 0,
    goToNextPage,
    goToPreviousPage,
    goToFirstPage,
    changePageSize,
  };
};
