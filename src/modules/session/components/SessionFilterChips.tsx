import { useTranslation } from 'react-i18next';

import { X } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import type { SessionListParams } from '../services/session.type';

type FilterKey = 'q' | 'session_type' | 'session_year' | 'status';

interface FilterChip {
  key: FilterKey;
  label: string;
}

interface SessionFilterChipsProps {
  filters: SessionListParams;
  onFiltersChange: (changes: Partial<SessionListParams>) => void;
  onClearFilters: () => void;
}

export const SessionFilterChips = ({
  filters,
  onFiltersChange,
  onClearFilters,
}: SessionFilterChipsProps) => {
  const { t } = useTranslation();
  const chips: FilterChip[] = [];

  if (filters.q !== undefined) {
    chips.push({ key: 'q', label: t('admin.sessions.chips.name', { q: filters.q }) });
  }
  if (filters.session_type !== undefined) {
    chips.push({ key: 'session_type', label: t(`admin.sessions.type.${filters.session_type}`) });
  }
  if (filters.session_year !== undefined) {
    chips.push({ key: 'session_year', label: String(filters.session_year) });
  }
  if (filters.status !== undefined) {
    chips.push({ key: 'status', label: t(`admin.sessions.status.${filters.status}`) });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label={t('admin.sessions.chips.label')}
      className="flex flex-wrap items-center gap-1.5"
    >
      {chips.map((chip) => (
        <Badge key={chip.key} variant="secondary" className="gap-1 pr-0.5">
          {chip.label}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={t('admin.sessions.chips.remove', { label: chip.label })}
            onClick={() => {
              onFiltersChange({ [chip.key]: undefined });
            }}
          >
            <X aria-hidden />
          </Button>
        </Badge>
      ))}
      <Button variant="link" size="sm" onClick={onClearFilters}>
        {t('admin.sessions.chips.clearAll')}
      </Button>
    </div>
  );
};
