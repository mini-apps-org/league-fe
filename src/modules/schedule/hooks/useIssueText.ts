import { useTranslation } from 'react-i18next';

import { useVenues } from '@/modules/session';

import type { DivisionSchedule, ScheduleIssue } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { isScheduleIssueCode } from '../utils/schedule-issues';
import { getScheduleTeams } from '../utils/season-grid';

// One sentence for an issue, naming its teams, venue, week and date.
export const useIssueText = (schedule: DivisionSchedule): ((issue: ScheduleIssue) => string) => {
  const { t } = useTranslation();
  const venuesQuery = useVenues();
  const teamNames = new Map(getScheduleTeams(schedule).map((team) => [team.id, team.name]));
  const weekDates = new Map(schedule.calendar.map((night) => [night.week_no, night.play_date]));

  const getIssueText = (issue: ScheduleIssue): string => {
    if (!isScheduleIssueCode(issue.code)) {
      return t('schedule.issues.code.unknown');
    }

    const venue = venuesQuery.data?.find((candidate) => candidate.id === issue.venue_id);

    return t(`schedule.issues.code.${issue.code}`, {
      teams: issue.team_ids
        .map((teamId) => teamNames.get(teamId) ?? t('schedule.issues.unknownTeam'))
        .join(', '),
      venue: venue?.name ?? t('schedule.issues.unknownVenue'),
      date: issue.play_date === null ? '' : formatPlayDate(issue.play_date, 'weekday'),
    });
  };

  return (issue) => {
    const playDate = weekDates.get(issue.week_no);

    if (issue.week_no === null || playDate === undefined) {
      return getIssueText(issue);
    }

    return t('schedule.issues.inWeek', {
      week: issue.week_no,
      date: formatPlayDate(playDate, 'weekday'),
      issue: getIssueText(issue),
    });
  };
};
