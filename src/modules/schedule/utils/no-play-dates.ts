import type {
  DivisionNoPlayDate,
  DivisionNoPlayDateInput,
  SessionNoPlayDate,
} from '../services/schedule.type';
import { getIsoWeekday, isPlayDate } from './league-time';
import type { SeasonPeriod } from './season-plan';

// league-be's maxNoPlayReasonLength.
export const MAX_NO_PLAY_REASON_LENGTH = 100;

export type NoPlayDateError = 'date' | 'wrongDay' | 'outsideSession' | 'duplicate' | 'reason';

export interface NoPlayDateRules {
  takenDates: readonly string[];
  period: SeasonPeriod;
  // A division only closes its own play day; a session closes any day.
  playDay: number | null;
}

export const getNoPlayDateError = (
  candidate: SessionNoPlayDate,
  { takenDates, period, playDay }: NoPlayDateRules,
): NoPlayDateError | null => {
  if (!isPlayDate(candidate.play_date)) {
    return 'date';
  }

  if (playDay !== null && getIsoWeekday(candidate.play_date) !== playDay) {
    return 'wrongDay';
  }

  if (candidate.play_date < period.startsOn || candidate.play_date > period.endsOn) {
    return 'outsideSession';
  }

  if (takenDates.includes(candidate.play_date)) {
    return 'duplicate';
  }

  return candidate.reason.trim() === '' ? 'reason' : null;
};

// The dates the division doesn't play: its own, and the session's it didn't opt out of.
export const getClosedDates = (dates: readonly DivisionNoPlayDate[]): string[] => {
  return dates.filter((date) => !date.is_play_allowed).map((date) => date.play_date);
};

// What the division stores itself. A session date needs a line only when it opts out.
export const getDivisionOwnDates = (
  dates: readonly DivisionNoPlayDate[],
): DivisionNoPlayDateInput[] => {
  return dates
    .filter((date) => date.source === 'DIVISION' || date.is_play_allowed)
    .map((date) => {
      return {
        play_date: date.play_date,
        reason: date.reason ?? '',
        is_play_allowed: date.is_play_allowed,
      };
    });
};

export const sortByPlayDate = <T extends { play_date: string }>(dates: readonly T[]): T[] => {
  return [...dates].sort((a, b) => a.play_date.localeCompare(b.play_date));
};
