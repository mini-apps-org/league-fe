import type {
  DivisionSchedule,
  ScheduleIssue,
  ScheduleMatch,
  ScheduleTeam,
} from '../services/schedule.type';

export const TIMEZONE = 'Asia/Ho_Chi_Minh';

export const buildTeam = (code: string): ScheduleTeam => {
  return { id: `team-${code}`, code, name: `Team ${code}` };
};

// 19:30 in Ho Chi Minh City on 12 January 2027, unless overridden.
export const buildMatch = (
  homeCode: string,
  awayCode: string,
  overrides: Partial<ScheduleMatch> = {},
): ScheduleMatch => {
  return {
    id: `match-${homeCode}-${awayCode}`,
    week_no: 1,
    status: 'DRAFT',
    is_locked: false,
    is_makeup: false,
    scheduled_at: '2027-01-12T12:30:00Z',
    original_scheduled_at: null,
    home_team: buildTeam(homeCode),
    away_team: buildTeam(awayCode),
    venue: { id: 'venue-1', name: 'The Rack Room', address: null },
    ...overrides,
  };
};

export const buildIssue = (overrides: Partial<ScheduleIssue>): ScheduleIssue => {
  return {
    code: 'TEAM_TWICE',
    severity: 'BLOCKING',
    week_no: null,
    team_ids: [],
    match_id: null,
    venue_id: null,
    play_date: null,
    ...overrides,
  };
};

export const buildSchedule = (overrides: Partial<DivisionSchedule> = {}): DivisionSchedule => {
  return {
    division_id: 'division-1',
    state: 'DRAFT',
    version: 1,
    first_play_date: '2027-01-12',
    night_count: 2,
    seed: 1,
    published_at: null,
    timezone: TIMEZONE,
    team_count: 4,
    calendar: [
      { kind: 'REGULAR', week_no: 1, play_date: '2027-01-12', reason: null },
      { kind: 'NO_PLAY', week_no: null, play_date: '2027-01-19', reason: 'Tết' },
      { kind: 'REGULAR', week_no: 2, play_date: '2027-01-26', reason: null },
    ],
    matches: [],
    byes: [],
    issues: [],
    ...overrides,
  };
};
