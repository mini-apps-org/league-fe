import { useTranslation } from 'react-i18next';

import { Checkbox } from '@/components/ui/checkbox';

import { useDataTable } from './data-table.context';

interface SelectAllCheckboxProps {
  rowIds: string[];
}

export const SelectAllCheckbox = ({ rowIds }: SelectAllCheckboxProps) => {
  const { t } = useTranslation();
  const { selection } = useDataTable();
  const selectedOnPage = rowIds.filter((id) => selection.selectedIds.has(id)).length;
  const isAllSelected = selectedOnPage > 0 && selectedOnPage === rowIds.length;
  const checked = selectedOnPage > 0 && !isAllSelected ? 'indeterminate' : isAllSelected;

  return (
    <Checkbox
      checked={checked}
      aria-label={t('common.table.selectAll')}
      onCheckedChange={(next) => {
        selection.setMany(rowIds, next === true);
      }}
    />
  );
};
