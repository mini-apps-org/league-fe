import { useTranslation } from 'react-i18next';

import type { PlayDay } from '../services/division.type';
import {
  DIVISION_STATUSES,
  type DivisionFilterGroup,
  isDivisionFormat,
  PLAY_DAYS,
} from '../utils/division-filters';

export interface DivisionLabels {
  getFormatLabel: (format: string) => string;
  getNightLabel: (playDay: PlayDay | null) => string;
  // The words for one filter value, shared by the desktop selects and the mobile sheet.
  getFilterLabel: (group: DivisionFilterGroup, value: string) => string;
}

export const useDivisionLabels = (): DivisionLabels => {
  const { t } = useTranslation();

  // league-be stores a free string, so a format the canvas doesn't offer shows as it comes.
  const getFormatLabel = (format: string): string => {
    return isDivisionFormat(format) ? t(`divisions.format.${format}`) : format;
  };

  const getNightLabel = (playDay: PlayDay | null): string => {
    return playDay === null ? t('divisions.noNight') : t(`common.weekday.${playDay}`);
  };

  const getFilterLabel = (group: DivisionFilterGroup, value: string): string => {
    if (value === '') {
      return t('divisions.filters.any');
    }

    if (group === 'format') {
      return getFormatLabel(value);
    }

    if (group === 'play_day') {
      return getNightLabel(PLAY_DAYS.find((day) => String(day) === value) ?? null);
    }

    const status = DIVISION_STATUSES.find((option) => option === value);

    return status === undefined ? value : t(`divisions.status.${status}`);
  };

  return { getFormatLabel, getNightLabel, getFilterLabel };
};
