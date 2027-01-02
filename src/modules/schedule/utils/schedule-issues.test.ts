import { describe, expect, it } from 'vitest';

import { buildIssue, buildMatch } from './schedule-fixtures';
import { getMatchIssueTeamIds, sortIssues } from './schedule-issues';

describe('sortIssues', () => {
  it('puts blocking issues first, then goes by week', () => {
    const issues = [
      buildIssue({ code: 'LONG_RUN', severity: 'WARNING', week_no: 1 }),
      buildIssue({ code: 'TEAM_MISSING', week_no: 4 }),
      buildIssue({ code: 'HOME_AWAY_UNEVEN', severity: 'WARNING' }),
      buildIssue({ code: 'TEAM_TWICE', week_no: 2 }),
    ];

    expect(sortIssues(issues).map((issue) => issue.code)).toEqual([
      'TEAM_TWICE',
      'TEAM_MISSING',
      'HOME_AWAY_UNEVEN',
      'LONG_RUN',
    ]);
  });
});

describe('getMatchIssueTeamIds', () => {
  const match = buildMatch('01', '02');

  it('marks the team of a week issue', () => {
    const issues = [buildIssue({ week_no: 1, team_ids: ['team-02'] })];

    expect([...getMatchIssueTeamIds(match, issues)]).toEqual(['team-02']);
  });

  it('ignores other weeks, other matches and warnings', () => {
    const issues = [
      buildIssue({ week_no: 2, team_ids: ['team-01'] }),
      buildIssue({ week_no: 1, match_id: 'match-x', team_ids: ['team-01'] }),
      buildIssue({ week_no: 1, severity: 'WARNING', team_ids: ['team-01'] }),
    ];

    expect(getMatchIssueTeamIds(match, issues).size).toBe(0);
  });
});
