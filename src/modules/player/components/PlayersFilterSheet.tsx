import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import { usePlayerFilterLabel } from '../hooks/usePlayerFilterLabel';
import type { PlayerFilterName, PlayerFilterParams } from '../hooks/usePlayerFilters';
import {
  DEFAULT_PLAYER_SORT,
  PLAYER_FILTER_GROUPS,
  PLAYER_FILTER_OPTIONS,
  PLAYER_SORTS,
  type PlayerFilterGroup,
  type PlayerSortOption,
} from '../utils/player-filters';

type SheetValues = Record<PlayerFilterGroup, string> & { sort: PlayerSortOption };

interface PlayersFilterSheetProps {
  params: PlayerFilterParams;
  onApply: (values: Partial<Record<PlayerFilterName, string>>) => void;
  onClose: () => void;
}

const getSheetValues = (params: PlayerFilterParams): SheetValues => {
  return {
    sort: params.sort,
    skill_level: params.skill_level,
    is_paid: params.is_paid,
    team_status: params.team_status,
  };
};

const CLEARED_VALUES: SheetValues = {
  sort: DEFAULT_PLAYER_SORT,
  skill_level: '',
  is_paid: '',
  team_status: '',
};

const OPTION_CLASS =
  'flex min-h-touch items-center gap-3 rounded-card border border-border px-3 text-sm has-[:checked]:border-primary has-[:checked]:font-semibold';

// The phone's filter-and-sort sheet: Filters and Sort both open it, sort first. Nothing
// applies until Show players, so one tap writes one URL.
export const PlayersFilterSheet = ({ params, onApply, onClose }: PlayersFilterSheetProps) => {
  const { t } = useTranslation();
  const getLabel = usePlayerFilterLabel();
  const [values, setValues] = useState<SheetValues>(getSheetValues(params));

  const setValue = (name: keyof SheetValues, value: string) => {
    setValues((previous) => {
      return { ...previous, [name]: value };
    });
  };

  return (
    <ResponsiveDrawer
      title={t('players.filters.sheetTitle')}
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => {
              setValues(CLEARED_VALUES);
            }}
          >
            {t('players.filters.reset')}
          </Button>
          <Button
            onClick={() => {
              onApply(values);
            }}
          >
            {t('players.filters.apply')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t('players.filters.sortBy')}</legend>
          {PLAYER_SORTS.map((option) => (
            <label key={option} className={OPTION_CLASS}>
              <input
                type="radio"
                name="players-sort"
                className="accent-primary"
                checked={values.sort === option}
                onChange={() => {
                  setValue('sort', option);
                }}
              />
              {t(`players.sort.${option}`)}
            </label>
          ))}
        </fieldset>
        {PLAYER_FILTER_GROUPS.map((group) => (
          <fieldset key={group} className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{t(`players.filters.${group}`)}</legend>
            {['', ...PLAYER_FILTER_OPTIONS[group]].map((option) => (
              <label key={option} className={OPTION_CLASS}>
                <input
                  type="radio"
                  name={`players-${group}`}
                  className="accent-primary"
                  checked={values[group] === option}
                  onChange={() => {
                    setValue(group, option);
                  }}
                />
                {getLabel(group, option)}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </ResponsiveDrawer>
  );
};
