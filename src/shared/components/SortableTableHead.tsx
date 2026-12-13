import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { ChevronDown, ChevronsUpDown, ChevronUp } from '@/components/icons';
import { TableHead } from '@/components/ui/table';
import type { SortDirection } from '@/shared/utils/sort';

interface SortableTableHeadProps {
  label: string;
  // Null when the table is sorted by another column.
  direction: SortDirection | null;
  align?: 'start' | 'end';
  className?: string;
  onSort: () => void;
}

// A column header that sorts its table: one arrow at a time, grey double arrow when idle,
// and it agrees with the Sort control because both read the same sort.
export const SortableTableHead = ({
  label,
  direction,
  align = 'start',
  className,
  onSort,
}: SortableTableHeadProps) => {
  const { t } = useTranslation();

  const getButtonLabel = (): string => {
    if (direction === 'ascending') {
      return t('common.sort.ascending', { column: label });
    }

    if (direction === 'descending') {
      return t('common.sort.descending', { column: label });
    }

    return t('common.sort.by', { column: label });
  };

  const getIcon = () => {
    if (direction === 'ascending') {
      return <ChevronUp className="size-4 text-primary" aria-hidden />;
    }

    if (direction === 'descending') {
      return <ChevronDown className="size-4 text-primary" aria-hidden />;
    }

    return <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden />;
  };

  return (
    <TableHead
      aria-sort={direction ?? 'none'}
      className={cn(align === 'end' && 'text-right', className)}
    >
      <button
        type="button"
        className={cn(
          'inline-flex items-center gap-1 rounded-sm',
          direction === null ? 'text-muted-foreground' : 'font-semibold text-foreground',
        )}
        aria-label={getButtonLabel()}
        onClick={onSort}
      >
        {label}
        {getIcon()}
      </button>
    </TableHead>
  );
};
