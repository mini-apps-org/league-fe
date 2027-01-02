import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { CalendarDays } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHasPermission } from '@/modules/auth';
import type { Session } from '@/modules/session';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';
import { formatDateRange } from '@/shared/utils/format';

import { useScheduleParams } from '../hooks/useScheduleParams';
import { useSessionSchedules } from '../services/schedule.hook';
import { DivisionSchedulePanel } from './DivisionSchedulePanel';
import { ScheduleDivisionTabs } from './ScheduleDivisionTabs';
import { ScheduleLoadError } from './ScheduleLoadError';
import { SessionNoPlayDrawer } from './SessionNoPlayDrawer';

interface SessionScheduleViewProps {
  session: Session;
}

export const SessionScheduleView = ({ session }: SessionScheduleViewProps) => {
  const { t } = useTranslation();
  const canUpdate = useHasPermission('schedule.update');
  const params = useScheduleParams();
  const schedulesQuery = useSessionSchedules(session.id);
  const [isNoPlayOpen, setIsNoPlayOpen] = useState(false);

  const renderBody = () => {
    if (schedulesQuery.isPending) {
      return (
        <div className="flex flex-col gap-5" aria-busy>
          <Skeleton className="h-19" />
          <Skeleton className="h-96" />
        </div>
      );
    }

    if (schedulesQuery.isError) {
      return <ScheduleLoadError onRetry={schedulesQuery.refetch} />;
    }

    const divisions = schedulesQuery.data;
    const selected =
      divisions.find((division) => division.division_id === params.divisionId) ?? divisions[0];

    if (!selected) {
      return (
        <StateCard
          icon={CalendarDays}
          title={t('schedule.empty.noDivisionsTitle')}
          body={t('schedule.empty.noDivisionsBody')}
          action={
            <Button asChild>
              <Link to={ROUTES.ADMIN_DIVISIONS}>{t('schedule.actions.createDivision')}</Link>
            </Button>
          }
        />
      );
    }

    return (
      <>
        <ScheduleDivisionTabs
          divisions={divisions}
          selected={selected}
          onSelect={params.setDivisionId}
        />
        <DivisionSchedulePanel
          key={selected.division_id}
          session={session}
          division={selected}
          params={params}
        />
      </>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageTitle description={formatDateRange(session.starts_on, session.ends_on)}>
          {t('schedule.pageTitle', { session: session.name })}
        </PageTitle>
        {canUpdate && (
          <Button
            variant="outline"
            onClick={() => {
              setIsNoPlayOpen(true);
            }}
          >
            {t('schedule.actions.holidays')}
          </Button>
        )}
      </div>
      {renderBody()}
      {isNoPlayOpen && (
        <SessionNoPlayDrawer
          session={session}
          onClose={() => {
            setIsNoPlayOpen(false);
          }}
        />
      )}
    </div>
  );
};
