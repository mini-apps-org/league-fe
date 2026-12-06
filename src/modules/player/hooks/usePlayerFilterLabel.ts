import { useTranslation } from 'react-i18next';

import { FEE_FILTERS, type PlayerFilterGroup, TEAM_STATUS_FILTERS } from '../utils/player-filters';

export type PlayerFilterLabel = (group: PlayerFilterGroup, value: string) => string;

// The words for one filter value, shared by the desktop selects, the chips and the sheet.
export const usePlayerFilterLabel = (): PlayerFilterLabel => {
  const { t } = useTranslation();

  return (group, value) => {
    if (value === '') {
      return t('players.filters.any');
    }

    if (group === 'skill_level') {
      return t('players.filters.skillValue', { level: value });
    }

    const fee = FEE_FILTERS.find((option) => option === value);

    if (group === 'is_paid' && fee !== undefined) {
      return t(`players.filters.fees.${fee}`);
    }

    const teamStatus = TEAM_STATUS_FILTERS.find((option) => option === value);

    return teamStatus === undefined ? value : t(`players.filters.teamStatus.${teamStatus}`);
  };
};
