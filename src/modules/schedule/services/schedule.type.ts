import type { PlayDay } from '@/modules/division';

// Mirrors league-be's internal/schedules DTOs, snake_case as they arrive on the wire. A
// `*_date` is a plain YYYY-MM-DD in the league's time zone; a `*_at` is an RFC 3339 instant.

export type ScheduleState = 'NONE' | 'DRAFT' | 'PUBLISHED';

export type ScheduleMatchStatus =
  'DRAFT' | 'SCHEDULED' | 'IN_PROGRESS' | 'PENDING_VERIFICATION' | 'PUBLISHED';

export const SCHEDULE_ISSUE_CODES = [
  'TEAM_TWICE',
  'TEAM_CLASH',
  'TEAM_MISSING',
  'TWO_BYES',
  'VENUE_MISSING',
  'OUTSIDE_SESSION',
  'SETTINGS_CHANGED',
  'NO_PLAY_CHANGED',
  'VENUE_OVER_CAPACITY',
  'LONG_RUN',
  'HOME_AWAY_UNEVEN',
] as const;

export type ScheduleIssueCode = (typeof SCHEDULE_ISSUE_CODES)[number];

export const MATCH_BLOCK_CODES = ['TEAM_CLASH', 'DATE_IN_PAST', 'OUTSIDE_SESSION'] as const;

export type MatchBlockCode = (typeof MATCH_BLOCK_CODES)[number];

export const MATCH_WARNING_CODES = [
  'MAKEUP_WINDOW',
  'MAKEUP_LAST_WEEKS',
  'MAKEUP_NOTICE',
  'CAPTAINS_NOT_AGREED',
  'PLAYER_CLASH',
  'VENUE_OVER_CAPACITY',
] as const;

export type MatchWarningCode = (typeof MATCH_WARNING_CODES)[number];

export interface SessionSchedule {
  division_id: string;
  division_name: string;
  format: string;
  play_day: PlayDay | null;
  // "HH:MM" in the league's time zone.
  start_time: string | null;
  // Active teams.
  team_count: number;
  state: ScheduleState;
  version: number | null;
  first_play_date: string | null;
  night_count: number | null;
  blocking_count: number;
  warning_count: number;
}

export interface ScheduleNight {
  kind: 'REGULAR' | 'NO_PLAY';
  // Null for NO_PLAY.
  week_no: number | null;
  play_date: string;
  reason: string | null;
}

export interface ScheduleTeam {
  id: string;
  code: string;
  name: string;
}

export interface ScheduleVenue {
  id: string;
  name: string;
  address: string | null;
}

export interface ScheduleMatch {
  id: string;
  week_no: number;
  status: ScheduleMatchStatus;
  // The night has started: no more changes.
  is_locked: boolean;
  // Moved to another date after publishing.
  is_makeup: boolean;
  scheduled_at: string;
  original_scheduled_at: string | null;
  home_team: ScheduleTeam;
  away_team: ScheduleTeam;
  venue: ScheduleVenue | null;
}

export interface ScheduleBye {
  id: string;
  week_no: number;
  team: ScheduleTeam;
}

export interface ScheduleIssue {
  // A plain string: league-be may add a code before this app knows it.
  code: string;
  severity: 'BLOCKING' | 'WARNING';
  week_no: number | null;
  team_ids: string[];
  match_id: string | null;
  venue_id: string | null;
  play_date: string | null;
}

export interface DivisionSchedule {
  division_id: string;
  state: ScheduleState;
  // Null while there is no schedule. Every write sends it back.
  version: number | null;
  first_play_date: string | null;
  night_count: number | null;
  seed: number | null;
  published_at: string | null;
  timezone: string;
  team_count: number;
  calendar: ScheduleNight[];
  matches: ScheduleMatch[];
  byes: ScheduleBye[];
  issues: ScheduleIssue[];
}

export interface GenerateScheduleInput {
  version: number | null;
  first_play_date: string;
  night_count: number;
  // Another seed gives another arrangement.
  seed: number;
}

export interface CreateMatchInput {
  version: number;
  week_no: number;
  home_team_id: string;
  away_team_id: string;
  scheduled_date?: string;
  start_time?: string;
  venue_id?: string;
  captains_agreed?: boolean;
  reason?: string;
}

// Only what changes, with the schedule's version.
export interface UpdateMatchInput {
  version: number;
  scheduled_date?: string;
  start_time?: string;
  venue_id?: string;
  home_team_id?: string;
  away_team_id?: string;
  captains_agreed?: boolean;
  reason?: string;
}

export interface DeleteMatchInput {
  version: number;
  // Required once the schedule is published.
  reason?: string;
}

// A match, or a bye when away_team is null.
export interface SchedulePreviewRow {
  id: string | null;
  week_no: number;
  status: 'DRAFT' | 'SCHEDULED' | 'BYE';
  is_makeup: boolean;
  scheduled_at: string;
  home_team: ScheduleTeam;
  away_team: ScheduleTeam | null;
  venue: ScheduleVenue | null;
}

export interface MatchChecks {
  // Each refuses the change.
  blocks: string[];
  // Each needs a reason.
  warnings: string[];
  // The players behind PLAYER_CLASH.
  clashing_players: { id: string; full_name: string }[];
  // The week's other match or bye that changes with this one.
  swap: { before: SchedulePreviewRow; after: SchedulePreviewRow } | null;
}

export interface SessionNoPlayDate {
  play_date: string;
  reason: string;
}

export interface AffectedDivision {
  division_id: string;
  division_name: string;
  schedule_state: ScheduleState;
  play_dates: string[];
}

export interface SessionNoPlayDatesResult {
  dates: SessionNoPlayDate[];
  affected_divisions: AffectedDivision[];
}

// The session's dates and the division's own, merged.
export interface DivisionNoPlayDate {
  play_date: string;
  reason: string | null;
  source: 'SESSION' | 'DIVISION';
  // The division plays although the session is closed.
  is_play_allowed: boolean;
}

export interface DivisionNoPlayDateInput {
  play_date: string;
  reason: string;
  is_play_allowed: boolean;
}
