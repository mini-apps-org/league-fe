import { useTranslation } from 'react-i18next';

import { useIsMobile } from '@/shared/hooks/useMobile';

import type { DivisionSchedule, ScheduleMatch } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { getMatchIssueTeamIds } from '../utils/schedule-issues';
import { getMovedStart, isNotPlayed, type ScheduleWeek } from '../utils/season-grid';
import { ScheduleMatchCards } from './ScheduleMatchCards';
import { ScheduleWeekTable } from './ScheduleWeekTable';

export interface MatchRow {
  match: ScheduleMatch;
  number: number;
  // Set when the match isn't on its week's night, such as a make-up.
  movedTo: string | null;
  isNotPlayed: boolean;
  issueTeamIds: Set<string>;
}

interface ScheduleWeekMatchesProps {
  schedule: DivisionSchedule;
  week: ScheduleWeek;
  startTime: string | null;
  today: string;
  title: string;
  // Absent when the admin may not change matches.
  onEdit?: (matchId: string) => void;
}

export const ScheduleWeekMatches = ({
  schedule,
  week,
  startTime,
  today,
  title,
  onEdit,
}: ScheduleWeekMatchesProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  const getMovedTo = (match: ScheduleMatch): string | null => {
    const start = getMovedStart(match, { playDate: week.playDate, startTime }, schedule.timezone);

    if (!start) {
      return null;
    }

    return t('schedule.match.startsAt', {
      date: formatPlayDate(start.playDate, 'weekday'),
      time: start.clock,
    });
  };

  const rows: MatchRow[] = week.matches.map((match, index) => {
    return {
      match,
      number: index + 1,
      movedTo: getMovedTo(match),
      isNotPlayed: isNotPlayed(match, today, schedule.timezone),
      issueTeamIds: getMatchIssueTeamIds(match, schedule.issues),
    };
  });
  const byes = week.byes.map((bye) => t('schedule.weeks.bye', { team: bye.team.name }));

  return isMobile ? (
    <ScheduleMatchCards rows={rows} byes={byes} onEdit={onEdit} />
  ) : (
    <div className="flex flex-col gap-3">
      <h2 className="text-body-lg font-semibold">{title}</h2>
      <ScheduleWeekTable label={title} rows={rows} byes={byes} onEdit={onEdit} />
    </div>
  );
};
