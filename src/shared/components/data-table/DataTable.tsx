import { cn } from 'cn';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { SearchX } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { ScrollableTable } from '@/shared/components/ScrollableTable';

import { BulkActionBar } from './BulkActionBar';
import { useDataTable } from './data-table.context';
import { DataTableCards } from './DataTableCards';
import { DataTableFooter } from './DataTableFooter';
import { DataTableGrid } from './DataTableGrid';
import { DataTableSkeleton } from './DataTableSkeleton';
import type { Column, EmptyCopy, RowAction, RowOptions, TableRows } from './types';

interface DataTableSelection {
  bulkActions: ReactNode;
}

interface DataTableProps<T> extends Omit<RowOptions<T>, 'rowActions' | 'isSelectable'> {
  tableRows: TableRows<T>;
  columns: Column<T>[];
  empty: EmptyCopy;
  rowActions?: RowAction<T>[];
  selection?: DataTableSelection;
  renderCard?: (row: T) => ReactNode;
}

const NO_ACTIONS: never[] = [];

export const DataTable = <T,>({
  tableRows,
  columns,
  empty,
  rowActions = NO_ACTIONS,
  selection,
  getRowId,
  getRowLabel,
  getRowHref,
  renderCard,
}: DataTableProps<T>) => {
  const { t } = useTranslation();
  const { state, view } = useDataTable();
  const rowOptions: RowOptions<T> = {
    rowActions: rowActions.filter((action) => action.isVisible !== false),
    isSelectable: selection !== undefined,
    getRowId,
    getRowLabel,
    getRowHref,
  };

  if (tableRows.status === 'error') {
    return <ErrorBanner error={tableRows.error} onRetry={tableRows.refetch} />;
  }

  if (tableRows.status === 'success' && tableRows.rows.length === 0) {
    if (!state.hasFilters) {
      return <EmptyState {...empty} />;
    }

    return (
      <EmptyState
        icon={SearchX}
        title={t('common.table.noMatches.title')}
        body={t('common.table.noMatches.body')}
        action={
          <Button
            variant="outline"
            onClick={() => {
              state.clearFilters();
            }}
          >
            {t('common.table.noMatches.clear')}
          </Button>
        }
      />
    );
  }

  const getBody = (): ReactNode => {
    if (tableRows.status === 'pending') {
      return <DataTableSkeleton view={view.view} columnCount={columns.length} />;
    }

    if (view.view === 'cards' && renderCard !== undefined) {
      return <DataTableCards rows={tableRows.rows} {...rowOptions} renderCard={renderCard} />;
    }

    return <DataTableGrid rows={tableRows.rows} columns={columns} {...rowOptions} />;
  };

  return (
    <div className="flex flex-col gap-3">
      {selection !== undefined && <BulkActionBar actions={selection.bulkActions} />}
      <div className="relative overflow-hidden rounded-card border border-border bg-card">
        <div
          aria-hidden
          className={cn(
            'absolute inset-x-0 top-0 z-20 h-0.5 bg-primary transition-opacity',
            tableRows.isRefetching ? 'animate-pulse opacity-100' : 'opacity-0',
          )}
        />
        {state.paging.mode === 'infinite' ? (
          <ScrollableTable
            hasMore={tableRows.nextCursor !== undefined}
            isLoadingMore={tableRows.isLoadingMore}
            onLoadMore={tableRows.loadMore}
          >
            {getBody()}
          </ScrollableTable>
        ) : (
          getBody()
        )}
        {tableRows.status === 'success' && tableRows.error !== null && (
          <ErrorBanner error={tableRows.error} onRetry={tableRows.refetch} />
        )}
        {tableRows.status === 'success' && <DataTableFooter tableRows={tableRows} />}
      </div>
    </div>
  );
};
