import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import type { PerSide } from './compute-match';

// The side that forfeited the match at put-up; null for a match played.
export const getForfeitingSide = (playerMatch: PlayerMatch): MatchSide | null => {
  switch (playerMatch.outcome) {
    case 'FORFEIT_HOME':
      return 'HOME';
    case 'FORFEIT_AWAY':
      return 'AWAY';
    case 'PLAYED':
      return null;
  }
};

// The night's points so far, from the caller's team's sent results; null when the team has
// sent none (or the caller is on neither roster).
export const getNightPoints = (teamMatch: TeamMatch): PerSide<number> | null => {
  const sent = teamMatch.player_matches.flatMap((playerMatch) => {
    return playerMatch.viewer_team_points ? [playerMatch.viewer_team_points] : [];
  });

  if (sent.length === 0) {
    return null;
  }

  return sent.reduce(
    (total, points) => {
      return { HOME: total.HOME + points.home_points, AWAY: total.AWAY + points.away_points };
    },
    { HOME: 0, AWAY: 0 },
  );
};
