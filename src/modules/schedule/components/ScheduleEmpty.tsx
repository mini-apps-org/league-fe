import { useTranslation } from 'react-i18next';

import { CalendarDays } from '@/components/icons';
import { StateCard } from '@/shared/components/StateCard';

import { useScheduleLabels } from '../hooks/useScheduleLabels';
import type { SessionSchedule } from '../services/schedule.type';
import { getSetupStep } from '../utils/schedule-setup';

interface ScheduleEmptyProps {
  division: SessionSchedule;
}

export const ScheduleEmpty = ({ division }: ScheduleEmptyProps) => {
  const { t } = useTranslation();
  const { getDivisionLine } = useScheduleLabels();
  const step = getSetupStep(division);

  const getCopy = (): { title: string; body: string } => {
    if (step === 'teams') {
      return {
        title:
          division.team_count === 0
            ? t('schedule.empty.noTeamsTitle')
            : t('schedule.empty.fewTeamsTitle'),
        body: t('schedule.empty.teamsBody'),
      };
    }

    if (step === 'night') {
      return { title: t('schedule.empty.nightTitle'), body: t('schedule.empty.nightBody') };
    }

    return { title: t('schedule.empty.title'), body: getDivisionLine(division) };
  };

  const { title, body } = getCopy();

  return <StateCard icon={CalendarDays} bordered={false} title={title} body={body} />;
};
