import { useTranslation } from 'react-i18next';

import { X } from '@/components/icons';
import { Button } from '@/components/ui/button';

import { usePlayerFilterLabel } from '../hooks/usePlayerFilterLabel';
import type { PlayerFilterParams } from '../hooks/usePlayerFilters';
import { PLAYER_FILTER_GROUPS, type PlayerFilterGroup } from '../utils/player-filters';

interface PlayerFilterChipsProps {
  params: PlayerFilterParams;
  onRemove: (group: PlayerFilterGroup) => void;
  onClearAll: () => void;
}

// A filter that isn't on its default shows here as a removable chip, with Clear all.
export const PlayerFilterChips = ({ params, onRemove, onClearAll }: PlayerFilterChipsProps) => {
  const { t } = useTranslation();
  const getLabel = usePlayerFilterLabel();
  const activeGroups = PLAYER_FILTER_GROUPS.filter((group) => params[group] !== '');

  if (activeGroups.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeGroups.map((group) => {
        const chipLabel = t('players.filters.chip', {
          group: t(`players.filters.${group}`),
          value: getLabel(group, params[group]),
        });

        return (
          <Button
            key={group}
            variant="secondary"
            size="sm"
            aria-label={t('players.filters.removeChip', {
              group: t(`players.filters.${group}`),
              value: getLabel(group, params[group]),
            })}
            onClick={() => {
              onRemove(group);
            }}
          >
            {chipLabel}
            <X aria-hidden />
          </Button>
        );
      })}
      <Button variant="ghost" size="sm" onClick={onClearAll}>
        {t('players.filters.clear')}
      </Button>
    </div>
  );
};
