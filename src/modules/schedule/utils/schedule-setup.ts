import type { SessionSchedule } from '../services/schedule.type';

// league-be's minTeamsPerSchedule.
const MIN_TEAMS = 2;

// What an unscheduled division needs next. league-be refuses to generate before the first two.
export type SetupStep = 'teams' | 'night' | 'generate';

export const getSetupStep = (division: SessionSchedule): SetupStep => {
  if (division.team_count < MIN_TEAMS) {
    return 'teams';
  }

  return division.play_day === null || division.start_time === null ? 'night' : 'generate';
};
