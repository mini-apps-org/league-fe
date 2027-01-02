import { addDays, getIsoWeekday } from './league-time';

const DAYS_PER_WEEK = 7;
// league-be's maxNightCount.
export const MAX_NIGHT_COUNT = 60;
// The session's last night is kept for the tournament.
const TOURNAMENT_NIGHTS = 1;

export interface SeasonPeriod {
  startsOn: string;
  endsOn: string;
}

interface NightRange {
  firstPlayDate: string;
  // The dates nobody plays.
  noPlayDates: readonly string[];
}

export const getFittingPlayDates = ({
  firstPlayDate,
  noPlayDates,
  endsOn,
}: NightRange & Pick<SeasonPeriod, 'endsOn'>): string[] => {
  const playDates: string[] = [];
  let playDate = firstPlayDate;

  while (playDate <= endsOn && playDates.length < MAX_NIGHT_COUNT) {
    if (!noPlayDates.includes(playDate)) {
      playDates.push(playDate);
    }
    playDate = addDays(playDate, DAYS_PER_WEEK);
  }

  return playDates;
};

export const getDefaultNightCount = (fittingCount: number): number => {
  return Math.max(1, fittingCount - TOURNAMENT_NIGHTS);
};

interface FirstNightContext {
  period: SeasonPeriod;
  playDay: number;
  today: string;
  noPlayDates: readonly string[];
}

// The first play day from today or the session's start, whichever is later, that is not a
// no-play night. Empty when none is left.
export const getDefaultFirstPlayDate = ({
  period,
  playDay,
  today,
  noPlayDates,
}: FirstNightContext): string => {
  const from = today > period.startsOn ? today : period.startsOn;
  const daysAhead = (playDay - getIsoWeekday(from) + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  const [first = ''] = getFittingPlayDates({
    firstPlayDate: addDays(from, daysAhead),
    noPlayDates,
    endsOn: period.endsOn,
  });

  return first;
};

export interface SeasonPreview {
  matchCount: number;
  matchesPerNight: number;
  // How often two teams meet, at least and at most.
  minMeetings: number;
  maxMeetings: number;
  hasByes: boolean;
  // The closest night count up to the limit where every pair meets equally often, or null when
  // there is none.
  evenNightCount: number | null;
}

const getEvenNightCount = (
  nightCount: number,
  nightsPerRound: number,
  maxNights: number,
): number | null => {
  const below = Math.floor(nightCount / nightsPerRound) * nightsPerRound;
  const above = below + nightsPerRound;
  const options = [below, above].filter((count) => count > 0 && count <= maxNights);

  if (options.length === 0) {
    return null;
  }

  return options.reduce((best, count) => {
    return Math.abs(count - nightCount) < Math.abs(best - nightCount) ? count : best;
  });
};

// In one full round every pair meets once: n - 1 nights, or n for an odd number of teams, when
// one team sits out each night.
export const getSeasonPreview = (
  teamCount: number,
  nightCount: number,
  maxNights: number,
): SeasonPreview => {
  const hasByes = teamCount % 2 === 1;
  const nightsPerRound = hasByes ? teamCount : teamCount - 1;
  const matchesPerNight = Math.floor(teamCount / 2);

  return {
    matchCount: matchesPerNight * nightCount,
    matchesPerNight,
    minMeetings: Math.floor(nightCount / nightsPerRound),
    maxMeetings: Math.ceil(nightCount / nightsPerRound),
    hasByes,
    evenNightCount: getEvenNightCount(nightCount, nightsPerRound, maxNights),
  };
};
