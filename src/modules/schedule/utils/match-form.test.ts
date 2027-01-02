import { describe, expect, it } from 'vitest';

import {
  findDoubleBooking,
  findFreeTeam,
  getMatchChange,
  getMatchFormValues,
  getMatchSchema,
  type MatchFormValues,
} from './match-form';
import { buildMatch, buildSchedule, buildTeam, TIMEZONE } from './schedule-fixtures';
import { getScheduleWeeks, type ScheduleWeek } from './season-grid';

const match = buildMatch('01', '02');
const values = getMatchFormValues(match, TIMEZONE);

const getWeek = (overrides: Parameters<typeof buildSchedule>[0]): ScheduleWeek => {
  const [week] = getScheduleWeeks(buildSchedule(overrides));

  if (!week) {
    throw new Error('the schedule has no week');
  }

  return week;
};

describe('getMatchChange', () => {
  it('is empty for an untouched form', () => {
    expect(values).toMatchObject({ date: '2027-01-12', time: '19:30' });
    expect(getMatchChange(match, values, TIMEZONE)).toEqual({});
  });

  it('sends only what changed', () => {
    expect(getMatchChange(match, { ...values, date: '2027-01-14' }, TIMEZONE)).toEqual({
      scheduled_date: '2027-01-14',
    });
  });

  it('sends the venue with a new home team, which would bring its own', () => {
    const swapped = { ...values, homeTeamId: 'team-02', awayTeamId: 'team-01' };

    expect(getMatchChange(match, swapped, TIMEZONE)).toEqual({
      home_team_id: 'team-02',
      away_team_id: 'team-01',
      venue_id: 'venue-1',
    });
  });
});

const getErrors = (
  input: MatchFormValues,
  publishedMatch: typeof match | null = null,
): string[] => {
  const result = getMatchSchema(publishedMatch).safeParse(input);

  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('getMatchSchema', () => {
  it('refuses the same team twice and missing fields', () => {
    expect(getErrors({ ...values, awayTeamId: 'team-01' })).toEqual(['sameTeam']);
    expect(getErrors({ ...values, date: '', time: '', homeTeamId: '', awayTeamId: '' })).toEqual([
      'date',
      'time',
      'homeTeam',
      'awayTeam',
    ]);
  });

  it('lets only a draft take two new teams at once', () => {
    const twoNew = { ...values, homeTeamId: 'team-03', awayTeamId: 'team-04' };

    expect(getErrors(twoNew)).toEqual([]);
    expect(getErrors(twoNew, match)).toEqual(['oneTeam']);
    expect(getErrors({ ...twoNew, homeTeamId: 'team-02' }, match)).toEqual([]);
  });

  it('takes no reason, or one of 5 to 300 characters', () => {
    expect(getErrors({ ...values, reason: '  ' })).toEqual([]);
    expect(getErrors({ ...values, reason: 'rain' })).toEqual(['reasonLength']);
    expect(getErrors({ ...values, reason: 'Venue flooded' })).toEqual([]);
    expect(getErrors({ ...values, reason: 'x'.repeat(301) })).toEqual(['reasonLength']);
  });
});

describe('double bookings', () => {
  const week = getWeek({
    matches: [match, buildMatch('03', '04')],
    byes: [{ id: 'bye', week_no: 1, team: buildTeam('05') }],
  });

  it("finds the team's other match, but not the one being edited", () => {
    expect(findDoubleBooking(values, week, match.id)).toBeNull();
    expect(findDoubleBooking({ ...values, awayTeamId: 'team-03' }, week, match.id)).toMatchObject({
      teamId: 'team-03',
      side: 'away',
      opponent: { code: '04' },
    });
  });

  it('counts the bye as taken', () => {
    expect(findDoubleBooking({ ...values, homeTeamId: 'team-05' }, week, match.id)).toEqual({
      teamId: 'team-05',
      side: 'home',
      opponent: null,
    });
  });

  it('suggests a team with no match, no bye and not in the form', () => {
    const teams = ['01', '02', '03', '04', '05', '06'].map(buildTeam);

    expect(findFreeTeam(teams, week, values)?.code).toBe('06');
    expect(findFreeTeam(teams.slice(0, 5), week, values)).toBeNull();
  });
});
