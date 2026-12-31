import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import { ROSTER_SORTS, type RosterSortOption } from '../utils/roster-sort';

interface RosterSortSheetProps {
  sort: RosterSortOption;
  // Players in the roster as filtered now; a sort never changes how many there are.
  total: number;
  onApply: (sort: RosterSortOption) => void;
  onClose: () => void;
}

// The phone's filter-and-sort sheet. league-be filters a roster only by search, so for now
// the sheet holds the sort alone.
export const RosterSortSheet = ({ sort, total, onApply, onClose }: RosterSortSheetProps) => {
  const { t } = useTranslation();
  const [pickedSort, setPickedSort] = useState<RosterSortOption>(sort);

  return (
    <ResponsiveDrawer
      title={t('teams.roster.sortSheetTitle')}
      footer={
        <Button
          onClick={() => {
            onApply(pickedSort);
          }}
        >
          {t('teams.roster.showPlayers', { count: total })}
        </Button>
      }
      onClose={onClose}
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{t('teams.roster.sortLabel')}</legend>
        {ROSTER_SORTS.map((option) => (
          <label
            key={option}
            className="flex min-h-touch items-center gap-3 rounded-card border border-border px-3 text-sm has-[:checked]:border-primary has-[:checked]:font-semibold"
          >
            <input
              type="radio"
              name="roster-sort"
              value={option}
              className="accent-primary"
              checked={pickedSort === option}
              onChange={() => {
                setPickedSort(option);
              }}
            />
            {t(`teams.rosterSort.${option}`)}
          </label>
        ))}
      </fieldset>
    </ResponsiveDrawer>
  );
};
