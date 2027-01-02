import type { VenueOption } from '@/modules/session';
import { useVenues } from '@/modules/session';
import { useTeams } from '@/modules/team';

import type { DivisionSchedule, ScheduleTeam } from '../services/schedule.type';
import { getScheduleTeams } from '../utils/season-grid';

// league-be's largest page, more than any division holds.
const TEAM_LIMIT = 200;

export interface MatchTeamOption extends ScheduleTeam {
  venueId: string | null;
}

export interface MatchOptions {
  teams: MatchTeamOption[];
  venues: VenueOption[];
  isPending: boolean;
}

// The division's teams and the venues. A team or venue the schedule uses stays listed even when
// its list doesn't have it, or doesn't load.
export const useMatchOptions = (schedule: DivisionSchedule): MatchOptions => {
  const teamsQuery = useTeams({ division_id: schedule.division_id, limit: TEAM_LIMIT });
  const venuesQuery = useVenues();
  const teams = new Map<string, MatchTeamOption>(
    getScheduleTeams(schedule).map((team) => [team.id, { ...team, venueId: null }]),
  );
  const venues = new Map<string, VenueOption>(
    schedule.matches.flatMap(({ venue }) => {
      return venue ? [[venue.id, { id: venue.id, name: venue.name }]] : [];
    }),
  );

  for (const team of teamsQuery.data?.pages.flatMap((page) => page.data) ?? []) {
    teams.set(team.id, {
      id: team.id,
      code: team.team_code,
      name: team.name,
      venueId: team.venue_id,
    });
  }
  for (const venue of venuesQuery.data ?? []) {
    venues.set(venue.id, venue);
  }

  return {
    teams: [...teams.values()].sort((a, b) => a.code.localeCompare(b.code)),
    venues: [...venues.values()],
    isPending: teamsQuery.isPending || venuesQuery.isPending,
  };
};
