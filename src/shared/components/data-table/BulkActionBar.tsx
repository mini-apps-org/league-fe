import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import { useDataTable } from './data-table.context';

interface BulkActionBarProps {
  actions: ReactNode;
}

// Sticks to the bottom of the screen on phones, where the toolbar has scrolled away.
export const BulkActionBar = ({ actions }: BulkActionBarProps) => {
  const { t } = useTranslation();
  const { selection } = useDataTable();
  const selectedCount = selection.selectedIds.size;

  if (selectedCount === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label={t('common.table.bulk.region')}
      className="flex flex-wrap items-center gap-3 rounded-card border border-primary bg-primary-soft px-4 py-2 max-md:sticky max-md:bottom-[max(1rem,env(safe-area-inset-bottom))] max-md:z-10"
    >
      <span className="flex-1 text-sm font-medium">
        {t('common.table.bulk.selected', { count: selectedCount })}
      </span>
      <Button variant="ghost" onClick={selection.clear}>
        {t('common.table.bulk.clear')}
      </Button>
      {actions}
    </div>
  );
};
