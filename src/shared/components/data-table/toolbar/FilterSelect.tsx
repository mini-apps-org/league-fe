import { useTranslation } from 'react-i18next';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useDataTable } from '../data-table.context';

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  name: string;
  label: string;
  // The "no filter" option, such as "All types". Defaults to "All".
  allLabel?: string;
  options: FilterOption[];
}

// Radix Select cannot hold an empty value, so "All" gets a sentinel of its own.
const ALL_VALUE = '__all__';

export const FilterSelect = ({ name, label, allLabel, options }: FilterSelectProps) => {
  const { t } = useTranslation();
  const { state } = useDataTable();
  const value = state.params.filters[name] ?? ALL_VALUE;

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        state.setFilters({ [name]: next === ALL_VALUE ? undefined : next });
      }}
    >
      <SelectTrigger className="w-full" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_VALUE}>{allLabel ?? t('common.table.all')}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
