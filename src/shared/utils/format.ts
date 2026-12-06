import { head, isEmpty, last, toUpper, words } from 'lodash-es';

import { i18next } from '@/shared/configs/i18n';

// "MT" for Minh Tran: first and last word, so a middle name never crowds the avatar.
export const getInitials = (name: string | undefined): string => {
  const nameParts = words(name, /\S+/g);
  const initialParts = nameParts.length > 1 ? [head(nameParts), last(nameParts)] : nameParts;
  const initials = toUpper(initialParts.map((part) => part?.charAt(0)).join(''));

  return isEmpty(initials) ? '?' : initials;
};

// Intl needs a BCP 47 tag; i18next carries 'en' | 'vi', which are already valid.
function activeLocale(): string {
  return i18next.language;
}

// "Tue 10 Nov, 19:30" — the fixture card's meta line. The backend sends RFC 3339, so the
// Date is constructed from a string Date can actually parse.
export function formatFixtureDateTime(isoDateTime: string): string {
  const parsed = new Date(isoDateTime);

  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(activeLocale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function formatDate(isoDateTime: string): string {
  const parsed = new Date(isoDateTime);

  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(activeLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

// "17 Nov 2026, 20:14" — when a roster change happened.
export const formatDateTime = (isoDateTime: string): string => {
  const parsed = new Date(isoDateTime);

  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(activeLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
};

// "71%", or an em dash before the first match rather than a misleading 0%.
export const formatWinRate = (won: number, played: number): string => {
  if (played === 0) {
    return '—';
  }

  return new Intl.NumberFormat(activeLocale(), { style: 'percent' }).format(won / played);
};

// "5 Feb – 9 Apr 2026" for a session. DATE columns carry no zone, so they are read and
// formatted as UTC; local time would shift a date back a day west of Greenwich.
export const formatDateRange = (startsOn: string, endsOn: string): string => {
  const start = new Date(`${startsOn}T00:00:00Z`);
  const end = new Date(`${endsOn}T00:00:00Z`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(activeLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatRange(start, end);
};

// "3/5" — matches won over matches played.
export function formatRecord(won: number, played: number): string {
  return `${won}/${played}`;
}
