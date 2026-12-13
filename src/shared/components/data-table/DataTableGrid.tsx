import { cn } from 'cn';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SortableTableHead } from '@/shared/components/data-table/SortableTableHead';
import { getNextSort, getSortDirection } from '@/shared/utils/sort';

import { useDataTable } from './data-table.context';
import { HIDE_BELOW_CLASS, isRowShortcutClick } from './row-click';
import { RowActions } from './RowActions';
import { RowCheckbox } from './RowCheckbox';
import { SelectAllCheckbox } from './SelectAllCheckbox';
import type { Column, RowOptions } from './types';

interface DataTableGridProps<T> extends RowOptions<T> {
  rows: T[];
  columns: Column<T>[];
}

const getColumnClass = <T,>(column: Column<T>): string => {
  return cn(
    column.align === 'end' && 'text-right',
    column.hideBelow !== undefined && HIDE_BELOW_CLASS[column.hideBelow],
    column.className,
  );
};

export const DataTableGrid = <T,>({
  rows,
  columns,
  rowActions,
  isSelectable,
  getRowId,
  getRowLabel,
  getRowHref,
}: DataTableGridProps<T>) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state, selection } = useDataTable();
  const hasActions = rowActions.length > 0;

  const handleSort = (column: Column<T>, sortKey: string): void => {
    const descendingFirst = new Set(column.firstSortDirection === 'descending' ? [sortKey] : []);
    const nextSort = getNextSort(state.params.sort, sortKey, descendingFirst);

    if (state.sorts.includes(nextSort)) {
      state.setSort(nextSort);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {isSelectable && (
            <TableHead className="w-10">
              <SelectAllCheckbox rowIds={rows.map(getRowId)} />
            </TableHead>
          )}
          {columns.map((column) => {
            if (column.sortKey === undefined) {
              return (
                <TableHead key={column.id} className={getColumnClass(column)}>
                  {column.header}
                </TableHead>
              );
            }

            const { sortKey } = column;

            return (
              <SortableTableHead
                key={column.id}
                label={column.header}
                direction={getSortDirection(state.params.sort, sortKey)}
                align={column.align}
                className={getColumnClass(column)}
                onSort={() => {
                  handleSort(column, sortKey);
                }}
              />
            );
          })}
          {hasActions && (
            <TableHead className="w-24">
              <span className="sr-only">{t('common.table.actions')}</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const rowId = getRowId(row);
          const href = getRowHref?.(row);

          return (
            <TableRow
              key={rowId}
              data-state={selection.selectedIds.has(rowId) ? 'selected' : undefined}
              className={cn(href !== undefined && 'cursor-pointer')}
              onClick={async (event) => {
                if (href !== undefined && isRowShortcutClick(event)) {
                  await navigate(href);
                }
              }}
            >
              {isSelectable && (
                <TableCell>
                  <RowCheckbox rowId={rowId} rowLabel={getRowLabel(row)} />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.id} className={getColumnClass(column)}>
                  {column.cell(row)}
                </TableCell>
              ))}
              {hasActions && (
                <TableCell>
                  <RowActions
                    row={row}
                    rowLabel={getRowLabel(row)}
                    actions={rowActions}
                    layout="buttons"
                  />
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
