import type {
  MatchSide,
  PlayerMatch,
  PlayerMatchOfficialResult,
  TeamMatch,
} from '../services/match.type';
import type { PerSide } from './compute-match';
import { getForfeitingSide } from './forfeit';
import { getPlayerNameBySide, getRaceBySide, getSkillLevelBySide } from './team-match';

export interface FinalResultSide {
  // null when this side forfeited the match.
  playerName: string | null;
  skillLevel: number | null;
  points: number;
  games: number;
  // The games this player must win; null on a forfeit.
  race: number | null;
  isWinner: boolean;
  isLagWinner: boolean;
  hasReachedRace: boolean;
}

export interface FinalResultRow {
  order: number;
  sides: PerSide<FinalResultSide>;
}

export interface FinalResult {
  publishedAt: string | null;
  // The side with the higher total; null on a tie.
  winnerSide: MatchSide | null;
  subtotal: PerSide<number>;
  bonus: PerSide<number>;
  total: PerSide<number>;
  rows: FinalResultRow[];
}

const getWinnerSide = (scores: PerSide<number>): MatchSide | null => {
  if (scores.HOME === scores.AWAY) {
    return null;
  }

  return scores.HOME > scores.AWAY ? 'HOME' : 'AWAY';
};

const getRowSide = (
  playerMatch: PlayerMatch,
  official: PlayerMatchOfficialResult,
  side: MatchSide,
): FinalResultSide => {
  const isHome = side === 'HOME';
  const isForfeit = getForfeitingSide(playerMatch) === side;
  const points = isHome ? official.home_points : official.away_points;
  const games = isHome ? official.home_games : official.away_games;
  const race = getRaceBySide(playerMatch, side);
  const matchWinner = getWinnerSide({ HOME: official.home_points, AWAY: official.away_points });

  return {
    playerName: isForfeit ? null : getPlayerNameBySide(playerMatch, side),
    skillLevel: isForfeit ? null : getSkillLevelBySide(playerMatch, side),
    points,
    games,
    race: isForfeit ? null : race,
    isWinner: matchWinner === side,
    isLagWinner: !isForfeit && official.lag_winner_side === side,
    hasReachedRace: race != null && games >= race,
  };
};

const getRow = (playerMatch: PlayerMatch): FinalResultRow | null => {
  const official = playerMatch.official_result;
  if (!official) {
    return null;
  }

  return {
    order: playerMatch.match_order,
    sides: {
      HOME: getRowSide(playerMatch, official, 'HOME'),
      AWAY: getRowSide(playerMatch, official, 'AWAY'),
    },
  };
};

// The published night as the final result shows it; null until the night is PUBLISHED.
export const getFinalResult = (teamMatch: TeamMatch): FinalResult | null => {
  const { result } = teamMatch;
  if (teamMatch.status !== 'PUBLISHED' || !result) {
    return null;
  }

  const total = { HOME: result.home_total, AWAY: result.away_total };

  return {
    publishedAt: teamMatch.published_at,
    winnerSide: getWinnerSide(total),
    subtotal: { HOME: result.home_subtotal, AWAY: result.away_subtotal },
    bonus: { HOME: result.home_bonus, AWAY: result.away_bonus },
    total,
    rows: teamMatch.player_matches.flatMap((playerMatch) => {
      const row = getRow(playerMatch);

      return row ? [row] : [];
    }),
  };
};
