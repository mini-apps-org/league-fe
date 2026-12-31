import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import type { DivisionFilterName } from '../hooks/useDivisionFilters';
import { useDivisionLabels } from '../hooks/useDivisionLabels';
import {
  DEFAULT_DIVISION_SORT,
  DIVISION_FILTER_GROUPS,
  DIVISION_FILTER_OPTIONS,
  DIVISION_SORTS,
  type DivisionFilterGroup,
  type DivisionFilterParams,
  type DivisionSortOption,
} from '../utils/division-filters';

type SheetValues = Record<DivisionFilterGroup, string> & { sort: DivisionSortOption };

interface DivisionsFilterSheetProps {
  params: DivisionFilterParams;
  onApply: (values: Partial<Record<DivisionFilterName, string>>) => void;
  onClose: () => void;
}

const getSheetValues = (params: DivisionFilterParams): SheetValues => {
  return {
    sort: params.sort,
    format: params.format,
    play_day: params.play_day,
    status: params.status,
  };
};

const CLEARED_VALUES: SheetValues = {
  sort: DEFAULT_DIVISION_SORT,
  format: '',
  play_day: '',
  status: '',
};

const OPTION_CLASS =
  'flex min-h-touch items-center gap-3 rounded-card border border-border px-3 text-sm has-[:checked]:border-primary has-[:checked]:font-semibold';

// The phone's filter-and-sort sheet. Nothing applies until Show divisions, so one tap writes
// one URL.
export const DivisionsFilterSheet = ({ params, onApply, onClose }: DivisionsFilterSheetProps) => {
  const { t } = useTranslation();
  const { getFilterLabel } = useDivisionLabels();
  const [values, setValues] = useState<SheetValues>(getSheetValues(params));

  const setValue = (name: keyof SheetValues, value: string) => {
    setValues((previous) => {
      return { ...previous, [name]: value };
    });
  };

  return (
    <ResponsiveDrawer
      title={t('divisions.filters.sheetTitle')}
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => {
              setValues(CLEARED_VALUES);
            }}
          >
            {t('divisions.filters.reset')}
          </Button>
          <Button
            onClick={() => {
              onApply(values);
            }}
          >
            {t('divisions.filters.apply')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t('divisions.filters.sortBy')}</legend>
          {DIVISION_SORTS.map((option) => (
            <label key={option} className={OPTION_CLASS}>
              <input
                type="radio"
                name="divisions-sort"
                className="accent-primary"
                checked={values.sort === option}
                onChange={() => {
                  setValue('sort', option);
                }}
              />
              {t(`divisions.sort.${option}`)}
            </label>
          ))}
        </fieldset>
        {DIVISION_FILTER_GROUPS.map((group) => (
          <fieldset key={group} className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{t(`divisions.filters.${group}`)}</legend>
            {['', ...DIVISION_FILTER_OPTIONS[group]].map((option) => (
              <label key={option} className={OPTION_CLASS}>
                <input
                  type="radio"
                  name={`divisions-${group}`}
                  className="accent-primary"
                  checked={values[group] === option}
                  onChange={() => {
                    setValue(group, option);
                  }}
                />
                {getFilterLabel(group, option)}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </ResponsiveDrawer>
  );
};
