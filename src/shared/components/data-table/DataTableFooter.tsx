import { useTranslation } from 'react-i18next';

import { ChevronLeft, ChevronRight } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PAGE_SIZES } from '@/shared/utils/paging';

import { useDataTable } from './data-table.context';
import type { TableRows } from './types';

interface DataTableFooterProps<T> {
  tableRows: TableRows<T>;
}

const useFooterSummary = <T,>(tableRows: TableRows<T>): string => {
  const { t } = useTranslation();
  const { state } = useDataTable();
  const shown = tableRows.rows.length;
  const total = tableRows.total ?? shown;

  if (state.paging.mode === 'infinite') {
    return t('common.table.footer.showing', { shown, total });
  }

  const from = state.paging.pageIndex * state.params.pageSize + 1;

  return t('common.table.footer.showingRange', { from, to: from + shown - 1, total });
};

export const DataTableFooter = <T,>({ tableRows }: DataTableFooterProps<T>) => {
  const { t } = useTranslation();
  const { state } = useDataTable();
  const { paging } = state;
  const summary = useFooterSummary(tableRows);
  const { nextCursor, isRefetching } = tableRows;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-sm text-muted-foreground">
      <p aria-live="polite" className="tabular">
        {summary}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2">
          {t('common.table.footer.perPage')}
          <Select
            value={String(state.params.pageSize)}
            onValueChange={(value) => {
              state.setPageSize(Number(value));
            }}
          >
            <SelectTrigger size="sm" aria-label={t('common.table.footer.perPage')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </span>
        {paging.mode === 'infinite' && nextCursor === undefined && (
          <span className="font-medium">{t('common.table.footer.end')}</span>
        )}
        {paging.mode === 'paged' && (
          <span className="flex gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={t('common.table.footer.previousPage')}
              disabled={paging.pageIndex === 0 || isRefetching}
              onClick={paging.goToPreviousPage}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={t('common.table.footer.nextPage')}
              disabled={nextCursor === undefined || isRefetching}
              onClick={() => {
                if (nextCursor !== undefined) {
                  paging.goToNextPage(nextCursor);
                }
              }}
            >
              <ChevronRight aria-hidden />
            </Button>
          </span>
        )}
      </div>
    </div>
  );
};
