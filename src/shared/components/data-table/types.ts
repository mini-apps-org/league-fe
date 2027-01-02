import type { ReactNode } from 'react';

import type { LucideIcon } from '@/components/icons';
import type { SortDirection } from '@/shared/utils/sort';

export type TableView = 'table' | 'cards';

export type PaginationMode = 'infinite' | 'paged';

export interface Column<T> {
  id: string;
  header: string;
  sortKey?: string;
  firstSortDirection?: SortDirection;
  align?: 'start' | 'end';
  className?: string;
  hideBelow?: 'lg' | 'xl';
  cell: (row: T) => ReactNode;
}

export interface RowAction<T> {
  id: string;
  icon: LucideIcon;
  tone?: 'default' | 'destructive';
  isVisible?: boolean;
  getLabel: (row: T) => string;
  onSelect: (row: T) => void | Promise<void>;
}

export interface TableRows<T> {
  rows: T[];
  total: number | undefined;
  status: 'pending' | 'error' | 'success';
  error: unknown;
  isRefetching: boolean;
  isLoadingMore: boolean;
  nextCursor: string | undefined;
  refetch: () => Promise<void>;
  loadMore: () => Promise<void>;
}

export interface EmptyCopy {
  icon: LucideIcon;
  title: string;
  body?: string;
  action?: ReactNode;
}

export interface SortOption {
  value: string;
  label: string;
}

export interface RowOptions<T> {
  rowActions: RowAction<T>[];
  isSelectable: boolean;
  getRowId: (row: T) => string;
  getRowLabel: (row: T) => string;
  getRowHref?: (row: T) => string;
}
