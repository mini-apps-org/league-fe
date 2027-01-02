import { i18next } from '@/shared/configs/i18n';

const DAY_MS = 24 * 60 * 60 * 1000;
const PLAY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// A play date is a plain date with no zone, so it is read and written as UTC midnight.
const parsePlayDate = (playDate: string): Date => {
  return new Date(`${playDate}T00:00:00Z`);
};

export const isPlayDate = (value: string): boolean => {
  return PLAY_DATE_PATTERN.test(value) && !Number.isNaN(parsePlayDate(value).getTime());
};

export const addDays = (playDate: string, days: number): string => {
  return new Date(parsePlayDate(playDate).getTime() + days * DAY_MS).toISOString().slice(0, 10);
};

// 1 = Monday … 7 = Sunday, as league-be's play_day.
export const getIsoWeekday = (playDate: string): number => {
  return parsePlayDate(playDate).getUTCDay() || 7;
};

const getLeagueParts = (instant: Date, timezone: string): Map<string, string> => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);

  return new Map(parts.map((part) => [part.type, part.value]));
};

// The day it is in the league when the instant happens, whatever zone this device is in.
export const getLeagueDate = (instant: Date, timezone: string): string => {
  const parts = getLeagueParts(instant, timezone);

  return `${parts.get('year')}-${parts.get('month')}-${parts.get('day')}`;
};

// "HH:MM", 24-hour, as `<input type="time">` takes it.
export const getLeagueClock = (instant: Date, timezone: string): string => {
  const parts = getLeagueParts(instant, timezone);

  return `${parts.get('hour')}:${parts.get('minute')}`;
};

const PLAY_DATE_STYLES = {
  // "8 Sep"
  short: { day: 'numeric', month: 'short' },
  // "Tue 8 Sep"
  weekday: { weekday: 'short', day: 'numeric', month: 'short' },
  // "Tue 8 Sep 2026"
  full: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
} as const;

export const formatPlayDate = (playDate: string, style: keyof typeof PLAY_DATE_STYLES): string => {
  return new Intl.DateTimeFormat(i18next.language, {
    ...PLAY_DATE_STYLES[style],
    timeZone: 'UTC',
  }).format(parsePlayDate(playDate));
};
