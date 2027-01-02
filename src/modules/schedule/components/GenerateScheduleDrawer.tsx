import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { PlayDay } from '@/modules/division';
import type { Session } from '@/modules/session';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import { useDivisionNoPlayDates } from '../services/schedule.hook';
import type { DivisionSchedule, SessionSchedule } from '../services/schedule.type';
import { GenerateScheduleForm } from './GenerateScheduleForm';
import { ScheduleLoadError } from './ScheduleLoadError';

interface GenerateScheduleDrawerProps {
  session: Session;
  division: SessionSchedule;
  playDay: PlayDay;
  schedule: DivisionSchedule;
  onDiscard: () => void;
  onClose: () => void;
}

// The form starts from the stored no-play nights, so it waits for them.
export const GenerateScheduleDrawer = (props: GenerateScheduleDrawerProps) => {
  const { t } = useTranslation();
  const { division, schedule, onClose } = props;
  const datesQuery = useDivisionNoPlayDates(division.division_id);

  if (datesQuery.data !== undefined) {
    return <GenerateScheduleForm {...props} storedDates={datesQuery.data} />;
  }

  return (
    <ResponsiveDrawer
      title={t(
        schedule.state === 'DRAFT' ? 'schedule.generate.settingsTitle' : 'schedule.generate.title',
      )}
      footer={
        <Button variant="outline" onClick={onClose}>
          {t('common.cancel')}
        </Button>
      }
      onClose={onClose}
    >
      {datesQuery.isError ? (
        <ScheduleLoadError bordered={false} onRetry={datesQuery.refetch} />
      ) : (
        <Skeleton className="h-72" aria-busy />
      )}
    </ResponsiveDrawer>
  );
};
