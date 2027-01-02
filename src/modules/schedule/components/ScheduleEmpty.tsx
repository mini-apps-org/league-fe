import { useTranslation } from 'react-i18next';

import { CalendarDays } from '@/components/icons';
import { StateCard } from '@/shared/components/StateCard';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { useScheduleLabels } from '../hooks/useScheduleLabels';
import type { SessionSchedule } from '../services/schedule.type';
import { getSetupStep } from '../utils/schedule-setup';
import { ScheduleSetupAction } from './ScheduleSetupAction';

interface ScheduleEmptyProps {
  division: SessionSchedule;
  onGenerate: () => void;
}

export const ScheduleEmpty = ({ division, onGenerate }: ScheduleEmptyProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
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

  return (
    <StateCard
      icon={CalendarDays}
      tone="primary"
      bordered={isMobile}
      title={title}
      body={body}
      action={
        isMobile ? undefined : <ScheduleSetupAction division={division} onGenerate={onGenerate} />
      }
    />
  );
};
