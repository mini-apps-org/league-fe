import { useTranslation } from 'react-i18next';

import { X } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { useDataTable } from '../data-table.context';

export interface FilterChip {
  // 'q' for the search, otherwise the filter's URL param name.
  name: string;
  label: string;
}

interface FilterChipsProps {
  chips: FilterChip[];
}

// The active search and filters, each removable on its own, so what narrows the list is always
// visible even on phones, where the selects stack out of view.
export const FilterChips = ({ chips }: FilterChipsProps) => {
  const { t } = useTranslation();
  const { state } = useDataTable();

  if (chips.length === 0) {
    return null;
  }

  const removeChip = (name: string): void => {
    if (name === 'q') {
      state.setSearch('');

      return;
    }

    state.setFilters({ [name]: undefined });
  };

  return (
    <div
      role="group"
      aria-label={t('common.table.chips.label')}
      className="flex flex-wrap items-center gap-1.5"
    >
      {chips.map((chip) => (
        <Badge key={chip.name} variant="secondary" className="gap-1 pr-0.5">
          {chip.label}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={t('common.table.chips.remove', { label: chip.label })}
            onClick={() => {
              removeChip(chip.name);
            }}
          >
            <X aria-hidden />
          </Button>
        </Badge>
      ))}
      <Button
        variant="link"
        size="sm"
        onClick={() => {
          state.clearFilters();
        }}
      >
        {t('common.table.chips.clearAll')}
      </Button>
    </div>
  );
};
