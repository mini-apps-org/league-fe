import type {
  DivisionSchedule,
  ScheduleBye,
  ScheduleMatch,
  ScheduleNight,
  ScheduleTeam,
} from '../services/schedule.type';
import { getLeagueClock, getLeagueDate } from './league-time';

export interface ScheduleWeek {
  weekNo: number;
  playDate: string;
  matches: ScheduleMatch[];
  byes: ScheduleBye[];
}

export const getScheduleWeeks = (schedule: DivisionSchedule): ScheduleWeek[] => {
  return schedule.calendar.flatMap((night) => {
    if (night.week_no === null) {
      return [];
    }

    return [
      {
        weekNo: night.week_no,
        playDate: night.play_date,
        matches: schedule.matches.filter((match) => match.week_no === night.week_no),
        byes: schedule.byes.filter((bye) => bye.week_no === night.week_no),
      },
    ];
  });
};

// The next night to play, today's included, or the last one once the season is over.
export const getCurrentWeekNo = (
  calendar: readonly ScheduleNight[],
  today: string,
): number | null => {
  const weeks = calendar.filter((night) => night.week_no !== null);
  const next = weeks.find((night) => night.play_date >= today) ?? weeks.at(-1);

  return next?.week_no ?? null;
};

// Every team in the schedule, by code.
export const getScheduleTeams = (
  schedule: Pick<DivisionSchedule, 'matches' | 'byes'>,
): ScheduleTeam[] => {
  const teams = new Map<string, ScheduleTeam>();

  for (const match of schedule.matches) {
    teams.set(match.home_team.id, match.home_team);
    teams.set(match.away_team.id, match.away_team);
  }
  for (const bye of schedule.byes) {
    teams.set(bye.team.id, bye.team);
  }

  return [...teams.values()].sort((a, b) => a.code.localeCompare(b.code));
};

const REGION_LENGTH = 2;

// Where the grid's short team codes start: past the region, unless the teams have several.
export const getShortCodeStart = (teams: readonly ScheduleTeam[]): number => {
  const regions = new Set(teams.map((team) => team.code.slice(0, REGION_LENGTH)));

  return regions.size > 1 ? 0 : REGION_LENGTH;
};

export interface SeasonGridCell {
  weekNo: number;
  // MULTIPLE is a team in two matches, or a match and a bye, in one week.
  kind: 'HOME' | 'AWAY' | 'BYE' | 'NONE' | 'MULTIPLE';
  opponent: ScheduleTeam | null;
}

export interface SeasonGridRow {
  team: ScheduleTeam;
  cells: SeasonGridCell[];
  homeCount: number;
  awayCount: number;
}

const getGridCell = (week: ScheduleWeek, teamId: string): SeasonGridCell => {
  const matches = week.matches.filter((match) => {
    return match.home_team.id === teamId || match.away_team.id === teamId;
  });
  const hasBye = week.byes.some((bye) => bye.team.id === teamId);
  const [match] = matches;

  if (!match) {
    return { weekNo: week.weekNo, kind: hasBye ? 'BYE' : 'NONE', opponent: null };
  }

  const isHome = match.home_team.id === teamId;
  const opponent = isHome ? match.away_team : match.home_team;

  if (matches.length > 1 || hasBye) {
    return { weekNo: week.weekNo, kind: 'MULTIPLE', opponent };
  }

  return { weekNo: week.weekNo, kind: isHome ? 'HOME' : 'AWAY', opponent };
};

export const getSeasonGrid = (schedule: DivisionSchedule): SeasonGridRow[] => {
  const weeks = getScheduleWeeks(schedule);

  return getScheduleTeams(schedule).map((team) => {
    return {
      team,
      cells: weeks.map((week) => getGridCell(week, team.id)),
      homeCount: schedule.matches.filter((match) => match.home_team.id === team.id).length,
      awayCount: schedule.matches.filter((match) => match.away_team.id === team.id).length,
    };
  });
};

// A past night nobody has scored: the match is still waiting to be played.
export const isNotPlayed = (match: ScheduleMatch, today: string, timezone: string): boolean => {
  return (
    match.status === 'SCHEDULED' && getLeagueDate(new Date(match.scheduled_at), timezone) < today
  );
};

export interface MatchStart {
  playDate: string;
  clock: string;
}

// When the match starts, only if that isn't its week's night and time.
export const getMovedStart = (
  match: ScheduleMatch,
  night: { playDate: string; startTime: string | null },
  timezone: string,
): MatchStart | null => {
  const start = new Date(match.scheduled_at);
  const playDate = getLeagueDate(start, timezone);
  const clock = getLeagueClock(start, timezone);
  const isOnTime = night.startTime === null || clock === night.startTime;

  return playDate === night.playDate && isOnTime ? null : { playDate, clock };
};
