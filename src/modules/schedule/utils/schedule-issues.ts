import {
  MATCH_BLOCK_CODES,
  MATCH_WARNING_CODES,
  type MatchBlockCode,
  type MatchWarningCode,
  SCHEDULE_ISSUE_CODES,
  type ScheduleIssue,
  type ScheduleIssueCode,
  type ScheduleMatch,
} from '../services/schedule.type';

export const isScheduleIssueCode = (code: string): code is ScheduleIssueCode => {
  return SCHEDULE_ISSUE_CODES.some((known) => known === code);
};

export const isMatchBlockCode = (code: string): code is MatchBlockCode => {
  return MATCH_BLOCK_CODES.some((known) => known === code);
};

export const isMatchWarningCode = (code: string): code is MatchWarningCode => {
  return MATCH_WARNING_CODES.some((known) => known === code);
};

const SEVERITY_ORDER = { BLOCKING: 0, WARNING: 1 } as const;

// Blocking first, then by week. An issue of the whole schedule comes before the weeks.
export const sortIssues = (issues: readonly ScheduleIssue[]): ScheduleIssue[] => {
  return [...issues].sort((a, b) => {
    return (
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || (a.week_no ?? 0) - (b.week_no ?? 0)
    );
  });
};

export const countBlockingIssues = (issues: readonly ScheduleIssue[]): number => {
  return issues.filter((issue) => issue.severity === 'BLOCKING').length;
};

export const getWeekIssues = (
  issues: readonly ScheduleIssue[],
  weekNo: number,
): ScheduleIssue[] => {
  return issues.filter((issue) => issue.week_no === weekNo);
};

// The teams to mark in one match: both when the issue is about the match, else the ones a team
// issue of its week names.
export const getMatchIssueTeamIds = (
  match: ScheduleMatch,
  issues: readonly ScheduleIssue[],
): Set<string> => {
  const teamIds = new Set<string>();

  for (const issue of getWeekIssues(issues, match.week_no)) {
    const isOtherMatch = issue.match_id !== null && issue.match_id !== match.id;

    if (!isOtherMatch && issue.severity === 'BLOCKING') {
      issue.team_ids.forEach((teamId) => teamIds.add(teamId));
    }
  }

  return new Set([match.home_team.id, match.away_team.id].filter((teamId) => teamIds.has(teamId)));
};
