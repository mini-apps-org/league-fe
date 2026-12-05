import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PlayerFilterChips } from '@/components/players/PlayerFilterChips';
import { PlayersFilterSheet } from '@/components/players/PlayersFilterSheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { useIsMobile } from '@/hooks/useMobile';
import { usePlayerFilterLabel } from '@/hooks/usePlayerFilterLabel';
import type { PlayerFilters } from '@/hooks/usePlayerFilters';
import { Funnel, Search } from '@/lib/icons';
import {
  countActiveFilters,
  PLAYER_FILTER_GROUPS,
  PLAYER_FILTER_OPTIONS,
  PLAYER_SORTS,
} from '@/lib/player-filters';

const SEARCH_DEBOUNCE_MS = 300;

// Radix Select can't hold '' as an item value, so "any" travels as this and maps back to ''.
const ANY_VALUE = 'any';

interface PlayersToolbarProps {
  filters: PlayerFilters;
}

// Search first, then the filters, then Sort: the admin console's filter pattern. On a phone
// the filters and the sort move into one sheet behind a Filters button.
export const PlayersToolbar = ({ filters }: PlayersToolbarProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const getLabel = usePlayerFilterLabel();
  const { params, setFilter, setFilters, clearFilters } = filters;
  const [typedQuery, setTypedQuery] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const activeFilterCount = countActiveFilters(params);

  const applySearch = useDebouncedCallback<string>((value) => {
    setFilter('q', value.trim());
    setTypedQuery(null);
  }, SEARCH_DEBOUNCE_MS);

  const handleQueryChange = (value: string) => {
    setTypedQuery(value);
    applySearch.schedule(value);
  };

  const handleClearAll = () => {
    applySearch.cancel();
    setTypedQuery(null);
    clearFilters();
  };

  const searchInput = (
    <div className="relative md:w-72">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        className="pl-9"
        value={typedQuery ?? params.q}
        placeholder={t('players.filters.search')}
        aria-label={t('players.filters.search')}
        onChange={(event) => {
          handleQueryChange(event.target.value);
        }}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      {isMobile ? (
        <div className="flex gap-2">
          <div className="flex-1">{searchInput}</div>
          <Button
            variant={activeFilterCount > 0 ? 'secondary' : 'outline'}
            onClick={() => {
              setIsSheetOpen(true);
            }}
          >
            <Funnel aria-hidden />
            {activeFilterCount > 0
              ? t('players.filters.openWithCount', { count: activeFilterCount })
              : t('players.filters.open')}
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {searchInput}
          {PLAYER_FILTER_GROUPS.map((group) => (
            <Select
              key={group}
              value={params[group] === '' ? ANY_VALUE : params[group]}
              onValueChange={(value) => {
                setFilter(group, value === ANY_VALUE ? '' : value);
              }}
            >
              <SelectTrigger className="w-40" aria-label={t(`players.filters.${group}`)}>
                <span className="text-muted-foreground">{t(`players.filters.${group}`)}:</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[ANY_VALUE, ...PLAYER_FILTER_OPTIONS[group]].map((option) => (
                  <SelectItem key={option} value={option}>
                    {getLabel(group, option === ANY_VALUE ? '' : option)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
          <Select
            value={params.sort}
            onValueChange={(value) => {
              setFilter('sort', value);
            }}
          >
            <SelectTrigger className="w-56 md:ml-auto" aria-label={t('players.filters.sort')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PLAYER_SORTS.map((option) => (
                <SelectItem key={option} value={option}>
                  {t(`players.sort.${option}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <PlayerFilterChips
        params={params}
        onRemove={(group) => {
          setFilter(group, '');
        }}
        onClearAll={handleClearAll}
      />
      {isSheetOpen && (
        <PlayersFilterSheet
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
};
