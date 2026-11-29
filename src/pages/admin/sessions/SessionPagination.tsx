import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SessionPagination as SessionPaginationState } from '@/hooks/useSessionPagination';
import { ChevronLeft, ChevronRight } from '@/lib/icons';
import { isSessionPageSize, SESSION_PAGE_SIZES } from '@/lib/session-filters';

interface SessionPaginationProps {
  pagination: SessionPaginationState;
  shownCount: number;
  totalCount: number;
  nextCursor: string | undefined;
  // While the next page loads, the controls wait instead of queuing a second move.
  isChangingPage: boolean;
}

export const SessionPagination = ({
  pagination,
  shownCount,
  totalCount,
  nextCursor,
  isChangingPage,
}: SessionPaginationProps) => {
  const { t } = useTranslation();
  const from = pagination.pageIndex * pagination.pageSize + 1;
  const to = from + shownCount - 1;

  const handlePageSizeChange = (value: string): void => {
    const pageSize = Number(value);
    if (isSessionPageSize(pageSize)) {
      pagination.changePageSize(pageSize);
    }
  };

  const handleNextPage = (): void => {
    if (nextCursor !== undefined) {
      pagination.goToNextPage(nextCursor);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
      <div className="flex items-center gap-2">
        <span className="max-md:hidden">{t('admin.sessions.footer.rowsPerPage')}</span>
        <Select
          value={String(pagination.pageSize)}
          disabled={isChangingPage}
          onValueChange={handlePageSizeChange}
        >
          <SelectTrigger size="sm" aria-label={t('admin.sessions.footer.rowsPerPage')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SESSION_PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <span className="tabular">
        {t('admin.sessions.footer.showing', { from, to, total: totalCount })}
      </span>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={t('admin.sessions.footer.previousPage')}
          disabled={!pagination.hasPreviousPage || isChangingPage}
          onClick={pagination.goToPreviousPage}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={t('admin.sessions.footer.nextPage')}
          disabled={nextCursor === undefined || isChangingPage}
          onClick={handleNextPage}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
    </div>
  );
};
