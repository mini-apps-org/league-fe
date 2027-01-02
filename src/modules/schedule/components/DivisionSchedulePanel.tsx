import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useHasPermission } from '@/modules/auth';
import type { Session } from '@/modules/session';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { useScheduleLabels } from '../hooks/useScheduleLabels';
import type { ScheduleParams } from '../hooks/useScheduleParams';
import { useDivisionSchedule } from '../services/schedule.hook';
import type { DivisionSchedule, SessionSchedule } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { ScheduleActions, type ScheduleDrawerKind } from './ScheduleActions';
import { ScheduleDrawers, type ScheduleDrawerTarget } from './ScheduleDrawers';
import { ScheduleEmpty } from './ScheduleEmpty';
import { ScheduleLoadError } from './ScheduleLoadError';
import { ScheduleSeason } from './ScheduleSeason';

interface DivisionSchedulePanelProps {
  session: Session;
  division: SessionSchedule;
  params: ScheduleParams;
}

export const DivisionSchedulePanel = ({
  session,
  division,
  params,
}: DivisionSchedulePanelProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canCreate = useHasPermission('schedule.create');
  const canUpdate = useHasPermission('schedule.update');
  const { getDivisionLine } = useScheduleLabels();
  const scheduleQuery = useDivisionSchedule(division.division_id);
  const [drawer, setDrawer] = useState<ScheduleDrawerTarget | null>(null);

  const handleOpen = (kind: ScheduleDrawerKind) => {
    setDrawer({ kind });
  };

  const summary = [
    getDivisionLine(division),
    division.night_count === null
      ? ''
      : t('schedule.summary.weeks', { count: division.night_count }),
  ]
    .filter((part) => part !== '')
    .join(' · ');

  const getNoPlayLine = (schedule: DivisionSchedule): string => {
    const dates = schedule.calendar
      .filter((night) => night.week_no === null)
      .map((night) => formatPlayDate(night.play_date, 'weekday'));

    return dates.length === 0 ? '' : t('schedule.noPlayLine', { dates: dates.join(' · ') });
  };

  const renderBody = () => {
    if (scheduleQuery.isPending) {
      return (
        <div className="flex flex-col gap-4 md:p-5" aria-busy>
          <Skeleton className="h-14" />
          <Skeleton className="h-72" />
        </div>
      );
    }

    if (scheduleQuery.isError) {
      return <ScheduleLoadError bordered={isMobile} onRetry={scheduleQuery.refetch} />;
    }

    const schedule = scheduleQuery.data;

    if (schedule.state === 'NONE') {
      return <ScheduleEmpty division={division} />;
    }

    const noPlayLine = getNoPlayLine(schedule);

    return (
      <>
        {(noPlayLine !== '' || !isMobile) && (
          <div className="flex flex-wrap items-center justify-between gap-3 md:px-5 md:pt-4">
            <p className="text-body-sm text-muted-foreground">{noPlayLine}</p>
            {!isMobile && (
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={0}
                aria-label={t('schedule.view.label')}
                value={params.view}
                onValueChange={(view) => {
                  if (view === 'week' || view === 'team') {
                    params.setView(view);
                  }
                }}
              >
                <ToggleGroupItem value="week">{t('schedule.view.week')}</ToggleGroupItem>
                <ToggleGroupItem value="team">{t('schedule.view.team')}</ToggleGroupItem>
              </ToggleGroup>
            )}
          </div>
        )}
        <ScheduleSeason
          schedule={schedule}
          division={division}
          params={params}
          onEdit={
            canUpdate && canCreate
              ? (matchId) => {
                  setDrawer({ kind: 'edit', matchId });
                }
              : undefined
          }
        />
      </>
    );
  };

  return (
    <section
      aria-label={division.division_name}
      className="flex flex-col gap-3.5 max-md:pb-16 md:gap-0 md:overflow-hidden md:rounded-card md:border md:bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 md:border-b md:px-5 md:py-4.5">
        <div className="flex flex-col gap-1">
          <p className="max-md:text-body-sm max-md:text-muted-foreground">{summary}</p>
          {division.state === 'DRAFT' && division.blocking_count > 0 && (
            <p className="text-body-sm text-destructive-text">
              {t('schedule.summary.publishBlocked', { count: division.blocking_count })}
            </p>
          )}
        </div>
        {isMobile && division.state === 'DRAFT' && canUpdate && (
          <Button
            variant="outline"
            onClick={() => {
              handleOpen('generate');
            }}
          >
            {t('schedule.actions.settings')}
          </Button>
        )}
        {(!isMobile || division.state !== 'PUBLISHED' || canCreate) && (
          <ScheduleActions division={division} onOpen={handleOpen} />
        )}
      </div>

      {renderBody()}

      {scheduleQuery.data !== undefined && drawer !== null && (
        <ScheduleDrawers
          session={session}
          division={division}
          schedule={scheduleQuery.data}
          target={drawer}
          weekNo={params.weekNo}
          onOpen={setDrawer}
          onClose={() => {
            setDrawer(null);
          }}
        />
      )}
    </section>
  );
};
