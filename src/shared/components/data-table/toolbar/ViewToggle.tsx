import { useTranslation } from 'react-i18next';

import { LayoutGrid, List } from '@/components/icons';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { useDataTable } from '../data-table.context';

export const ViewToggle = () => {
  const { t } = useTranslation();
  const { view } = useDataTable();

  if (!view.canSwitchView) {
    return null;
  }

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={view.view}
      aria-label={t('common.table.view.label')}
      onValueChange={(next) => {
        if (next === 'table' || next === 'cards') {
          view.setView(next);
        }
      }}
    >
      <ToggleGroupItem value="table" aria-label={t('common.table.view.table')}>
        <List aria-hidden />
      </ToggleGroupItem>
      <ToggleGroupItem value="cards" aria-label={t('common.table.view.cards')}>
        <LayoutGrid aria-hidden />
      </ToggleGroupItem>
    </ToggleGroup>
  );
};
