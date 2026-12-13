import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Search } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { useDebouncedCallback } from '@/shared/hooks/useDebouncedCallback';

import { useDataTable } from '../data-table.context';

const SEARCH_DEBOUNCE_MS = 300;

interface SearchDraft {
  baseQuery: string;
  text: string;
}

interface TableSearchProps {
  placeholder?: string;
}

export const TableSearch = ({ placeholder }: TableSearchProps) => {
  const { t } = useTranslation();
  const { state } = useDataTable();
  const query = state.params.q;
  const [draft, setDraft] = useState<SearchDraft>({ baseQuery: query, text: query });
  const text = draft.baseQuery === query ? draft.text : query;
  const debouncedSearch = useDebouncedCallback((value: string) => {
    state.setSearch(value);
  }, SEARCH_DEBOUNCE_MS);
  const label = placeholder ?? t('common.table.search');

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        className="pl-9"
        value={text}
        placeholder={label}
        aria-label={label}
        onChange={(event) => {
          setDraft({ baseQuery: query, text: event.target.value });
          debouncedSearch.schedule(event.target.value);
        }}
      />
    </div>
  );
};
