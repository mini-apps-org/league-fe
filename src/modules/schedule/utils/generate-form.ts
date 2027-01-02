import type { DivisionSchedule, GenerateScheduleInput } from '../services/schedule.type';
import { getIsoWeekday, isPlayDate } from './league-time';
import {
  getDefaultFirstPlayDate,
  getDefaultNightCount,
  getFittingPlayDates,
  type SeasonPeriod,
} from './season-plan';

const MAX_SEED = 2 ** 31;

// Null means untouched: the value follows the schedule, or the default for the no-play dates.
export interface GenerateFormEdits {
  firstPlayDate: string | null;
  nightCount: string | null;
}

export interface GenerateContext {
  schedule: Pick<DivisionSchedule, 'first_play_date' | 'night_count'>;
  period: SeasonPeriod;
  playDay: number;
  today: string;
  // The dates the division doesn't play.
  closedDates: readonly string[];
}

export type FirstNightError = 'firstNight' | 'wrongDay' | 'outsideSession' | 'noPlayNight';
export type NightCountError = 'nights' | 'tooManyNights';

export interface GeneratePlan {
  firstPlayDate: string;
  nightCount: string;
  // The nights that fit from the first one, capped by league-be's limit.
  fittingDates: string[];
  firstNightError: FirstNightError | null;
  nightCountError: NightCountError | null;
}

const getFirstNightError = (
  firstPlayDate: string,
  { period, playDay, closedDates }: GenerateContext,
): FirstNightError | null => {
  if (!isPlayDate(firstPlayDate)) {
    return 'firstNight';
  }

  if (firstPlayDate < period.startsOn || firstPlayDate > period.endsOn) {
    return 'outsideSession';
  }

  if (getIsoWeekday(firstPlayDate) !== playDay) {
    return 'wrongDay';
  }

  return closedDates.includes(firstPlayDate) ? 'noPlayNight' : null;
};

const getNightCountError = (nightCount: string, fittingCount: number): NightCountError | null => {
  if (!/^[1-9]\d*$/.test(nightCount)) {
    return 'nights';
  }

  return Number(nightCount) > fittingCount ? 'tooManyNights' : null;
};

export const getGeneratePlan = (
  edits: GenerateFormEdits,
  context: GenerateContext,
): GeneratePlan => {
  const { schedule, period, playDay, today, closedDates } = context;
  const firstPlayDate =
    edits.firstPlayDate ??
    schedule.first_play_date ??
    getDefaultFirstPlayDate({ period, playDay, today, noPlayDates: closedDates });
  const firstNightError = getFirstNightError(firstPlayDate, context);
  const fittingDates =
    firstNightError === null
      ? getFittingPlayDates({ firstPlayDate, noPlayDates: closedDates, endsOn: period.endsOn })
      : [];
  const nightCount =
    edits.nightCount ?? String(schedule.night_count ?? getDefaultNightCount(fittingDates.length));

  return {
    firstPlayDate,
    nightCount,
    fittingDates,
    firstNightError,
    // Without a valid first night, how many fit is unknown.
    nightCountError:
      firstNightError === null ? getNightCountError(nightCount, fittingDates.length) : null,
  };
};

export const getNewSeed = (): GenerateScheduleInput['seed'] => {
  return Math.floor(Math.random() * MAX_SEED);
};
