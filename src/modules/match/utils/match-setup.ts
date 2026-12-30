import type { PlayerMatch } from '../services/match.type';
import type { MatchSetup } from './compute-match';

// The races and skill levels put up for the match; null for a row put up without them.
export const getMatchSetup = (playerMatch: PlayerMatch): MatchSetup | null => {
  const { home_race, away_race, home_skill_level, away_skill_level } = playerMatch;

  if (
    home_race === null ||
    away_race === null ||
    home_skill_level === null ||
    away_skill_level === null
  ) {
    return null;
  }

  return {
    races: { HOME: home_race, AWAY: away_race },
    skillLevels: { HOME: home_skill_level, AWAY: away_skill_level },
  };
};
