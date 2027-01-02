import { useTranslation } from 'react-i18next';

import { useIsMobile } from '@/shared/hooks/useMobile';

import { useOpenWeek } from '../hooks/useOpenWeek';
import type { ScheduleParams } from '../hooks/useScheduleParams';
import type { DivisionSchedule, SessionSchedule } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { ScheduleIssues } from './ScheduleIssues';
import { ScheduleTeamGrid } from './ScheduleTeamGrid';
import { ScheduleWeekMatches } from './ScheduleWeekMatches';
import { WeekChips } from './WeekChips';
import { WeekStepper } from './WeekStepper';

interface ScheduleSeasonProps {
  schedule: DivisionSchedule;
  division: SessionSchedule;
  params: ScheduleParams;
  onEdit?: (matchId: string) => void;
}

export const ScheduleSeason = ({ schedule, division, params, onEdit }: ScheduleSeasonProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { weeks, week, currentWeekNo, today } = useOpenWeek(schedule, params.weekNo);

  if (!week) {
    return null;
  }

  const date = formatPlayDate(week.playDate, 'weekday');
  const title =
    division.start_time === null
      ? t('schedule.weeks.titleNoTime', { week: week.weekNo, date })
      : t('schedule.weeks.title', { week: week.weekNo, date, time: division.start_time });
  const issueWeekNos = new Set(
    schedule.issues
      .filter((issue) => issue.severity === 'BLOCKING')
      .flatMap((issue) => (issue.week_no === null ? [] : [issue.week_no])),
  );
  const matches = (
    <ScheduleWeekMatches
      schedule={schedule}
      week={week}
      startTime={division.start_time}
      today={today}
      title={title}
      onEdit={onEdit}
    />
  );
  const issues = <ScheduleIssues schedule={schedule} onOpenWeek={params.setWeekNo} />;

  if (isMobile) {
    return (
      <>
        <WeekStepper
          weeks={weeks}
          selectedWeekNo={week.weekNo}
          issueWeekNos={issueWeekNos}
          title={title}
          onSelect={params.setWeekNo}
        />
        {issues}
        {matches}
      </>
    );
  }

  return (
    <>
      <div className="border-b px-4 pt-2 pb-3">
        <WeekChips
          calendar={schedule.calendar}
          selectedWeekNo={week.weekNo}
          currentWeekNo={currentWeekNo}
          issueWeekNos={issueWeekNos}
          onSelect={params.setWeekNo}
        />
      </div>
      <div className="flex flex-col gap-4 p-5">
        {issues}
        {params.view === 'team' ? (
          <ScheduleTeamGrid schedule={schedule} selectedWeekNo={week.weekNo} />
        ) : (
          matches
        )}
      </div>
    </>
  );
};
