import type { PlayerActiveTeam } from '../services/player.type';

export interface PlayerSeasonTotals {
  matchesPlayed: number;
  matchesWon: number;
  totalPoints: number;
}

// The profile's stat cards: this season's active teams added up. Each team's numbers are the
// player's in that team's division (players_stats), so they never double count.
export const getSeasonTotals = (
  teams: PlayerActiveTeam[] | null | undefined,
): PlayerSeasonTotals => {
  if (!teams?.length) {
    return { matchesPlayed: 0, matchesWon: 0, totalPoints: 0 };
  }
  return teams.reduce<PlayerSeasonTotals>(
    (totals, team) => {
      return {
        matchesPlayed: totals.matchesPlayed + team.matches_played,
        matchesWon: totals.matchesWon + team.matches_won,
        totalPoints: totals.totalPoints + team.total_points,
      };
    },
    { matchesPlayed: 0, matchesWon: 0, totalPoints: 0 },
  );
};
