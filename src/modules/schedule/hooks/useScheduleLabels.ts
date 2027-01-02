import { useTranslation } from 'react-i18next';

import type { SessionSchedule } from '../services/schedule.type';

export interface ScheduleLabels {
  // "Tuesdays 19:30", or '' until the division has a night.
  getNightLabel: (division: SessionSchedule) => string;
  // "Tuesdays 19:30 · 10 teams"
  getDivisionLine: (division: SessionSchedule) => string;
}

export const useScheduleLabels = (): ScheduleLabels => {
  const { t } = useTranslation();

  const getNightLabel = ({ play_day: playDay, start_time: startTime }: SessionSchedule): string => {
    if (playDay === null) {
      return '';
    }

    const night = t(`divisions.detail.weekly.${playDay}`);

    return startTime === null ? night : t('schedule.summary.night', { night, time: startTime });
  };

  const getDivisionLine = (division: SessionSchedule): string => {
    return [getNightLabel(division), t('schedule.summary.teams', { count: division.team_count })]
      .filter((part) => part !== '')
      .join(' · ');
  };

  return { getNightLabel, getDivisionLine };
};
