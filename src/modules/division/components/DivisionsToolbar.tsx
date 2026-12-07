import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Funnel, Search } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useIsMobile } from '@/shared/hooks/useMobile';

import type { DivisionFilters } from '../hooks/useDivisionFilters';
import { useDivisionLabels } from '../hooks/useDivisionLabels';
import {
  countActiveDivisionFilters,
  DIVISION_FILTER_GROUPS,
  DIVISION_FILTER_OPTIONS,
  DIVISION_SORTS,
} from '../utils/division-filters';
import { DivisionsFilterSheet } from './DivisionsFilterSheet';

// Radix Select can't hold '' as an item value, so "any" travels as this and maps back to ''.
const ANY_VALUE = 'any';

interface DivisionsToolbarProps {
  filters: DivisionFilters;
  disabled: boolean;
}

// Search first, then the filters, then Sort: the admin console's filter pattern. On a phone
// the filters and the sort move into one sheet behind a Filters button. The whole session is
// loaded, so search filters as you type, with no debounce.
export const DivisionsToolbar = ({ filters, disabled }: DivisionsToolbarProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { getFilterLabel } = useDivisionLabels();
  const { params, setFilter, setFilters } = filters;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const activeFilterCount = countActiveDivisionFilters(params);

  const searchInput = (
    <div className="relative md:w-64">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        className="pl-9"
        value={params.q}
        disabled={disabled}
        placeholder={t('divisions.filters.search')}
        aria-label={t('divisions.filters.search')}
        onChange={(event) => {
          setFilter('q', event.target.value);
        }}
      />
    </div>
  );

  if (isMobile) {
    return (
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">{searchInput}</div>
        <Button
          variant={activeFilterCount > 0 ? 'secondary' : 'outline'}
          disabled={disabled}
          onClick={() => {
            setIsSheetOpen(true);
          }}
        >
          <Funnel aria-hidden />
          {activeFilterCount > 0
            ? t('divisions.filters.openWithCount', { count: activeFilterCount })
            : t('divisions.filters.open')}
        </Button>
        {isSheetOpen && (
          <DivisionsFilterSheet
            params={params}
            onApply={(values) => {
              setFilters(values);
              setIsSheetOpen(false);
            }}
            onClose={() => {
              setIsSheetOpen(false);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {searchInput}
      {DIVISION_FILTER_GROUPS.map((group) => (
        <Select
          key={group}
          value={params[group] === '' ? ANY_VALUE : params[group]}
          disabled={disabled}
          onValueChange={(value) => {
            setFilter(group, value === ANY_VALUE ? '' : value);
          }}
        >
          <SelectTrigger className="w-44" aria-label={t(`divisions.filters.${group}`)}>
            <span className="text-muted-foreground">{t(`divisions.filters.${group}`)}:</span>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[ANY_VALUE, ...DIVISION_FILTER_OPTIONS[group]].map((option) => (
              <SelectItem key={option} value={option}>
                {getFilterLabel(group, option === ANY_VALUE ? '' : option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      <Select
        value={params.sort}
        disabled={disabled}
        onValueChange={(value) => {
          setFilter('sort', value);
        }}
      >
        <SelectTrigger className="w-56 lg:ml-auto" aria-label={t('divisions.filters.sort')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DIVISION_SORTS.map((option) => (
            <SelectItem key={option} value={option}>
              {t(`divisions.sort.${option}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
