import { cn } from 'cn';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';

import { useDataTable } from './data-table.context';
import { isRowShortcutClick } from './row-click';
import { RowActions } from './RowActions';
import { RowCheckbox } from './RowCheckbox';
import type { RowOptions } from './types';

interface DataTableCardsProps<T> extends RowOptions<T> {
  rows: T[];
  renderCard: (row: T) => ReactNode;
}

export const DataTableCards = <T,>({
  rows,
  rowActions,
  isSelectable,
  getRowId,
  getRowLabel,
  getRowHref,
  renderCard,
}: DataTableCardsProps<T>) => {
  const navigate = useNavigate();
  const { selection } = useDataTable();

  return (
    <ul className="grid gap-3 p-3 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => {
        const rowId = getRowId(row);
        const href = getRowHref?.(row);

        return (
          // The card's own link is the keyboard path; a click elsewhere on it is a shortcut.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
          <li
            key={rowId}
            data-state={selection.selectedIds.has(rowId) ? 'selected' : undefined}
            className={cn(
              'flex items-start gap-3 rounded-card border border-border bg-card p-4 data-[state=selected]:border-primary',
              href !== undefined && 'cursor-pointer',
            )}
            onClick={async (event) => {
              if (href !== undefined && isRowShortcutClick(event)) {
                await navigate(href);
              }
            }}
          >
            {isSelectable && <RowCheckbox rowId={rowId} rowLabel={getRowLabel(row)} />}
            <div className="min-w-0 flex-1">{renderCard(row)}</div>
            <RowActions row={row} rowLabel={getRowLabel(row)} actions={rowActions} layout="menu" />
          </li>
        );
      })}
    </ul>
  );
};
