import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChevronsUpDown, Search } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebouncedCallback } from '@/shared/hooks/useDebouncedCallback';
import { useIsMobile } from '@/shared/hooks/useMobile';

import type { RosterFilterName } from '../hooks/useRosterFilters';
import { ROSTER_SORTS, type RosterSortOption } from '../utils/roster-sort';
import { RosterSortSheet } from './RosterSortSheet';

const SEARCH_DEBOUNCE_MS = 300;

interface RosterToolbarProps {
  query: string;
  sort: RosterSortOption;
  total: number;
  onFilterChange: (name: RosterFilterName, value: string) => void;
}

// Search first, then Sort, as the admin console's filter pattern orders them. The URL holds
// the applied search; the input shows what is being typed until the debounce applies it.
export const RosterToolbar = ({ query, sort, total, onFilterChange }: RosterToolbarProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [typedQuery, setTypedQuery] = useState<string | null>(null);
  const [isSortSheetOpen, setIsSortSheetOpen] = useState(false);

  const applySearch = useDebouncedCallback<string>((value) => {
    onFilterChange('q', value.trim());
    setTypedQuery(null);
  }, SEARCH_DEBOUNCE_MS);

  const handleQueryChange = (value: string) => {
    setTypedQuery(value);
    applySearch.schedule(value);
  };

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative md:w-80">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          className="pl-9"
          value={typedQuery ?? query}
          placeholder={t('teams.roster.search')}
          aria-label={t('teams.roster.search')}
          onChange={(event) => {
            handleQueryChange(event.target.value);
          }}
        />
      </div>
      {isMobile ? (
        <Button
          variant="outline"
          onClick={() => {
            setIsSortSheetOpen(true);
          }}
        >
          <ChevronsUpDown aria-hidden />
          {t(`teams.rosterSort.${sort}`)}
        </Button>
      ) : (
        <Select
          value={sort}
          onValueChange={(value) => {
            onFilterChange('sort', value);
          }}
        >
          <SelectTrigger className="md:w-64" aria-label={t('teams.roster.sortLabel')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROSTER_SORTS.map((option) => (
              <SelectItem key={option} value={option}>
                {t(`teams.rosterSort.${option}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {isSortSheetOpen && (
        <RosterSortSheet
          sort={sort}
          total={total}
          onApply={(pickedSort) => {
            onFilterChange('sort', pickedSort);
            setIsSortSheetOpen(false);
          }}
          onClose={() => {
            setIsSortSheetOpen(false);
          }}
        />
      )}
    </div>
  );
};
