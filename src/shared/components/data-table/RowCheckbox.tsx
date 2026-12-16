import { useTranslation } from 'react-i18next';

import { Checkbox } from '@/components/ui/checkbox';

import { useDataTable } from './data-table.context';

interface RowCheckboxProps {
  rowId: string;
  rowLabel: string;
}

export const RowCheckbox = ({ rowId, rowLabel }: RowCheckboxProps) => {
  const { t } = useTranslation();
  const { selection } = useDataTable();

  return (
    <Checkbox
      checked={selection.selectedIds.has(rowId)}
      aria-label={t('common.table.select', { name: rowLabel })}
      onCheckedChange={() => {
        selection.toggle(rowId);
      }}
    />
  );
};
