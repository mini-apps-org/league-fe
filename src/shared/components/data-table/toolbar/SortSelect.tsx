import { useTranslation } from 'react-i18next';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useDataTable } from '../data-table.context';
import type { SortOption } from '../types';

interface SortSelectProps {
  options: SortOption[];
}

// Reads the same sort as the column headers, so the two always agree.
export const SortSelect = ({ options }: SortSelectProps) => {
  const { t } = useTranslation();
  const { state } = useDataTable();

  return (
    <Select
      value={state.params.sort}
      onValueChange={(sort) => {
        state.setSort(sort);
      }}
    >
      <SelectTrigger className="w-full" aria-label={t('common.table.sort')}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
