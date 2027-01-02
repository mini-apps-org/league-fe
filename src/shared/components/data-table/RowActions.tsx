import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Ellipsis } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import type { RowAction } from './types';

interface RowActionsProps<T> {
  row: T;
  rowLabel: string;
  actions: RowAction<T>[];
  layout: 'buttons' | 'menu';
}

// A clickable row opens its item, so a click on its controls must not reach the row.
const stopRowClick = (event: MouseEvent): void => {
  event.stopPropagation();
};

export const RowActions = <T,>({ row, rowLabel, actions, layout }: RowActionsProps<T>) => {
  const { t } = useTranslation();

  if (actions.length === 0) {
    return null;
  }

  if (layout === 'buttons') {
    return (
      <span className="flex items-center justify-end gap-1">
        {actions.map(({ id, icon: Icon, getLabel, onSelect }) => (
          <Button
            key={id}
            variant="ghost"
            size="icon"
            aria-label={getLabel(row)}
            onClick={async (event) => {
              stopRowClick(event);
              await onSelect(row);
            }}
          >
            <Icon aria-hidden />
          </Button>
        ))}
      </span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={stopRowClick}>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('common.table.moreActions', { name: rowLabel })}
        >
          <Ellipsis aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={stopRowClick}>
        {actions.map(({ id, icon: Icon, tone, getLabel, onSelect }) => (
          <DropdownMenuItem
            key={id}
            variant={tone === 'destructive' ? 'destructive' : 'default'}
            onSelect={async () => {
              await onSelect(row);
            }}
          >
            <Icon aria-hidden />
            {getLabel(row)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
