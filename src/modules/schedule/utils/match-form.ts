import { z } from 'zod';

import type {
  CreateMatchInput,
  ScheduleMatch,
  ScheduleTeam,
  UpdateMatchInput,
} from '../services/schedule.type';
import { getLeagueClock, getLeagueDate, isPlayDate } from './league-time';
import type { ScheduleWeek } from './season-grid';

// league-be's minReasonLength and maxReasonLength.
export const MIN_REASON_LENGTH = 5;
export const MAX_REASON_LENGTH = 300;

const CLOCK_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface MatchFormValues {
  date: string;
  time: string;
  homeTeamId: string;
  awayTeamId: string;
  // '' when neither the match nor its home team has one.
  venueId: string;
  captainsAgreed: boolean;
  reason: string;
}

// Zod messages are these ids; the form translates them as `schedule.form.errors.<id>`.
export const MATCH_FORM_ERRORS = [
  'date',
  'time',
  'homeTeam',
  'awayTeam',
  'sameTeam',
  'oneTeam',
  'reasonRequired',
  'reasonLength',
] as const;

export type MatchFormError = (typeof MATCH_FORM_ERRORS)[number];

export const isMatchFormError = (message: string | undefined): message is MatchFormError => {
  return MATCH_FORM_ERRORS.some((error) => error === message);
};

export const getMatchFormValues = (match: ScheduleMatch, timezone: string): MatchFormValues => {
  const start = new Date(match.scheduled_at);

  return {
    date: getLeagueDate(start, timezone),
    time: getLeagueClock(start, timezone),
    homeTeamId: match.home_team.id,
    awayTeamId: match.away_team.id,
    venueId: match.venue?.id ?? '',
    captainsAgreed: false,
    reason: '',
  };
};

const isReasonLengthValid = (reason: string): boolean => {
  const { length } = reason.trim();

  return length === 0 || (length >= MIN_REASON_LENGTH && length <= MAX_REASON_LENGTH);
};

const getNewTeamIds = (
  match: ScheduleMatch,
  values: Pick<MatchFormValues, 'homeTeamId' | 'awayTeamId'>,
): string[] => {
  return [values.homeTeamId, values.awayTeamId].filter((teamId) => {
    return teamId !== match.home_team.id && teamId !== match.away_team.id;
  });
};

// A published match takes one new team at a time, because each one swaps places with another
// match of the week. Whether a reason is needed depends on league-be's checks, so the form adds
// that error itself.
export const getMatchSchema = (
  publishedMatch: ScheduleMatch | null,
): z.ZodType<MatchFormValues, MatchFormValues> => {
  return z
    .object({
      date: z.string().refine(isPlayDate, { error: 'date' }),
      time: z.string().regex(CLOCK_PATTERN, { error: 'time' }),
      homeTeamId: z.string().min(1, { error: 'homeTeam' }),
      awayTeamId: z.string().min(1, { error: 'awayTeam' }),
      venueId: z.string(),
      captainsAgreed: z.boolean(),
      reason: z.string().refine(isReasonLengthValid, { error: 'reasonLength' }),
    })
    .refine((values) => values.homeTeamId === '' || values.homeTeamId !== values.awayTeamId, {
      path: ['awayTeamId'],
      error: 'sameTeam',
    })
    .refine((values) => !publishedMatch || getNewTeamIds(publishedMatch, values).length <= 1, {
      path: ['awayTeamId'],
      error: 'oneTeam',
    });
};

export type MatchChange = Omit<UpdateMatchInput, 'version' | 'captains_agreed' | 'reason'>;

// Only what differs from the stored match; empty when nothing does. A new home team would
// bring its own venue, so the chosen one is then always sent.
export const getMatchChange = (
  match: ScheduleMatch,
  values: MatchFormValues,
  timezone: string,
): MatchChange => {
  const stored = getMatchFormValues(match, timezone);
  const change: MatchChange = {};

  if (values.date !== stored.date) {
    change.scheduled_date = values.date;
  }
  if (values.time !== stored.time) {
    change.start_time = values.time;
  }
  if (values.homeTeamId !== stored.homeTeamId) {
    change.home_team_id = values.homeTeamId;
  }
  if (values.awayTeamId !== stored.awayTeamId) {
    change.away_team_id = values.awayTeamId;
  }

  const isVenueChanged = values.venueId !== stored.venueId || change.home_team_id !== undefined;

  if (values.venueId !== '' && isVenueChanged) {
    change.venue_id = values.venueId;
  }

  return change;
};

export const getNewMatch = (
  values: MatchFormValues,
  week: Pick<ScheduleWeek, 'weekNo'>,
): Omit<CreateMatchInput, 'version' | 'captains_agreed' | 'reason'> => {
  return {
    week_no: week.weekNo,
    home_team_id: values.homeTeamId,
    away_team_id: values.awayTeamId,
    scheduled_date: values.date,
    start_time: values.time,
    ...(values.venueId === '' ? {} : { venue_id: values.venueId }),
  };
};

export interface DoubleBooking {
  teamId: string;
  side: 'home' | 'away';
  // The team's other match that week; null when it has the bye.
  opponent: ScheduleTeam | null;
}

// The first chosen team that already has a match or the bye in the week. `matchId` is the
// match being edited, or null for a new one.
export const findDoubleBooking = (
  values: Pick<MatchFormValues, 'homeTeamId' | 'awayTeamId'>,
  week: ScheduleWeek,
  matchId: string | null,
): DoubleBooking | null => {
  const otherMatches = week.matches.filter((match) => match.id !== matchId);
  const sides = [
    { side: 'away', teamId: values.awayTeamId },
    { side: 'home', teamId: values.homeTeamId },
  ] as const;

  for (const { side, teamId } of sides) {
    const other = otherMatches.find((match) => {
      return match.home_team.id === teamId || match.away_team.id === teamId;
    });

    if (other) {
      const opponent = other.home_team.id === teamId ? other.away_team : other.home_team;

      return { teamId, side, opponent };
    }

    if (week.byes.some((bye) => bye.team.id === teamId)) {
      return { teamId, side, opponent: null };
    }
  }

  return null;
};

// A team with neither a match nor the bye that week, and not chosen in the form.
export const findFreeTeam = <T extends { id: string }>(
  teams: readonly T[],
  week: ScheduleWeek,
  values: Pick<MatchFormValues, 'homeTeamId' | 'awayTeamId'>,
): T | null => {
  const busyTeamIds = new Set([
    values.homeTeamId,
    values.awayTeamId,
    ...week.matches.flatMap((match) => [match.home_team.id, match.away_team.id]),
    ...week.byes.map((bye) => bye.team.id),
  ]);

  return teams.find((team) => !busyTeamIds.has(team.id)) ?? null;
};
