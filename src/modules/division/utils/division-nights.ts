import type { Division, PlayDay } from '../services/division.type';
import { PLAY_DAYS } from './division-filters';

export interface DivisionNight {
  // Null is the "No night set" column.
  playDay: PlayDay | null;
  divisions: Division[];
}

export interface WeekSummary {
  divisionCount: number;
  // Only divisions with a team limit have slots, so both counts leave the others out.
  filledSlots: number;
  totalSlots: number;
  openCount: number;
}

const compareByStartTime = (a: Division, b: Division): number => {
  return (a.start_time ?? '~').localeCompare(b.start_time ?? '~');
};

// Monday to Sunday, each with its divisions by start time, plus a "No night set" night only
// when a division has none.
export const getDivisionNights = (divisions: readonly Division[]): DivisionNight[] => {
  const nights: DivisionNight[] = PLAY_DAYS.map((playDay) => {
    return {
      playDay,
      divisions: divisions
        .filter((division) => division.play_day === playDay)
        .sort(compareByStartTime),
    };
  });
  const withoutNight = divisions.filter((division) => division.play_day === null);

  if (withoutNight.length === 0) {
    return nights;
  }

  return [...nights, { playDay: null, divisions: withoutNight }];
};

export const getWeekSummary = (divisions: readonly Division[]): WeekSummary => {
  const limited = divisions.filter((division) => division.max_teams !== null);

  return {
    divisionCount: divisions.length,
    filledSlots: limited.reduce((sum, division) => sum + division.team_count, 0),
    totalSlots: limited.reduce((sum, division) => sum + (division.max_teams ?? 0), 0),
    openCount: divisions.filter((division) => division.status === 'OPEN').length,
  };
};

// The share of the team limit taken, 0–100, for the teams bar. No limit means no bar.
export const getTeamFillPercent = (division: Division): number | null => {
  if (division.max_teams === null) {
    return null;
  }

  return Math.min(100, Math.round((division.team_count / division.max_teams) * 100));
};

export const isDivisionFull = (division: Division): boolean => {
  return division.max_teams !== null && division.team_count >= division.max_teams;
};

export type NightCounts = Record<PlayDay, number>;

// How many divisions already play each night, leaving out the one being edited, for the form's
// night buttons ("2 div" or "free").
export const getNightCounts = (
  divisions: readonly Division[],
  excludedDivisionId: string,
): NightCounts => {
  const counts: NightCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  const others = divisions.filter((division) => division.id !== excludedDivisionId);

  for (const division of others) {
    if (division.play_day !== null) {
      counts[division.play_day] += 1;
    }
  }

  return counts;
};

// The session's other divisions on the same night as `division`, by start time. None when the
// division has no night.
export const getSameNightDivisions = (
  divisions: readonly Division[],
  division: Division,
): Division[] => {
  if (division.play_day === null) {
    return [];
  }

  return divisions
    .filter((other) => other.id !== division.id && other.play_day === division.play_day)
    .sort(compareByStartTime);
};
