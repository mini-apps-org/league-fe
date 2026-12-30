import { describe, expect, it } from 'vitest';

import type {
  PlayerMatch,
  PlayerMatchOfficialResult,
  TeamMatch,
  TeamMatchResult,
} from '../services/match.type';
import { getFinalResult } from './final-result';

const OFFICIAL: PlayerMatchOfficialResult = {
  home_games: 4,
  away_games: 4,
  home_points: 2,
  away_points: 1,
  total_innings: 16,
  lag_winner_side: 'HOME',
};

const buildPlayerMatch = (overrides: Partial<PlayerMatch> = {}): PlayerMatch => {
  return {
    id: 'pm-1',
    match_order: 1,
    first_put_up_side: 'HOME',
    status: 'PUBLISHED',
    outcome: 'PLAYED',
    home_player_id: 'p-home',
    home_player_name: 'Pham Van Dung',
    home_skill_level: 5,
    home_race: 4,
    away_player_id: 'p-away',
    away_player_name: 'Nguyen Van Tuan',
    away_skill_level: 6,
    away_race: 5,
    is_home_result_submitted: true,
    is_away_result_submitted: true,
    viewer_team_points: null,
    official_result: OFFICIAL,
    updated_at: '2026-11-10T14:00:00Z',
    ...overrides,
  };
};

const RESULT: TeamMatchResult = {
  home_subtotal: 9,
  away_subtotal: 6,
  home_bonus: 1,
  away_bonus: 1,
  home_total: 10,
  away_total: 7,
};

const buildTeamMatch = (overrides: Partial<TeamMatch> = {}): TeamMatch => {
  return {
    id: 'tm-1',
    division_id: 'div-1',
    week_no: 10,
    home_team_id: 't-home',
    home_team_name: 'Corner Pocket Crew',
    away_team_id: 't-away',
    away_team_name: 'Eight Ball Bandits',
    venue_id: null,
    scheduled_at: '2026-11-10T12:00:00Z',
    status: 'PUBLISHED',
    first_put_up_side: 'HOME',
    first_put_up_set_by: null,
    first_put_up_set_at: null,
    put_up_order: ['HOME', 'AWAY', 'HOME', 'AWAY', 'HOME'],
    put_up_locked_by: null,
    put_up_locked_by_name: null,
    put_up_locked_until: null,
    player_matches: [buildPlayerMatch()],
    viewer_side: null,
    last_reset: null,
    replay_requests: [],
    published_at: '2026-11-11T09:30:00Z',
    result: RESULT,
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-11T09:30:00Z',
    ...overrides,
  };
};

describe('getFinalResult', () => {
  it('is null until the night is published', () => {
    expect(getFinalResult(buildTeamMatch({ status: 'PENDING_VERIFICATION' }))).toBeNull();
    expect(getFinalResult(buildTeamMatch({ result: null }))).toBeNull();
  });

  it('takes the subtotal, bonus and total from the result and crowns the higher total', () => {
    const finalResult = getFinalResult(buildTeamMatch());

    expect(finalResult?.subtotal).toEqual({ HOME: 9, AWAY: 6 });
    expect(finalResult?.bonus).toEqual({ HOME: 1, AWAY: 1 });
    expect(finalResult?.total).toEqual({ HOME: 10, AWAY: 7 });
    expect(finalResult?.winnerSide).toBe('HOME');
    expect(finalResult?.publishedAt).toBe('2026-11-11T09:30:00Z');
  });

  it('has no winner on a tie', () => {
    const tied = { ...RESULT, home_total: 8, away_total: 8 };

    expect(getFinalResult(buildTeamMatch({ result: tied }))?.winnerSide).toBeNull();
  });

  it('marks the match winner, the lag winner and a side that reached its race', () => {
    const [row] = getFinalResult(buildTeamMatch())?.rows ?? [];

    expect(row?.sides.HOME).toMatchObject({
      playerName: 'Pham Van Dung',
      skillLevel: 5,
      points: 2,
      games: 4,
      race: 4,
      isWinner: true,
      isLagWinner: true,
      hasReachedRace: true,
    });
    expect(row?.sides.AWAY).toMatchObject({
      points: 1,
      games: 4,
      race: 5,
      isWinner: false,
      isLagWinner: false,
      hasReachedRace: false,
    });
  });

  it('shows the forfeiting side with no player, skill level, race or lag', () => {
    const forfeit = buildPlayerMatch({
      outcome: 'FORFEIT_AWAY',
      away_player_id: null,
      away_player_name: null,
      away_skill_level: null,
      away_race: null,
      official_result: {
        ...OFFICIAL,
        home_games: 0,
        away_games: 0,
        home_points: 2,
        away_points: 0,
        lag_winner_side: null,
      },
    });
    const [row] = getFinalResult(buildTeamMatch({ player_matches: [forfeit] }))?.rows ?? [];

    expect(row?.sides.AWAY).toMatchObject({
      playerName: null,
      skillLevel: null,
      race: null,
      points: 0,
      isWinner: false,
      isLagWinner: false,
      hasReachedRace: false,
    });
    expect(row?.sides.HOME.isWinner).toBe(true);
  });

  it('leaves out a player match with no official result', () => {
    const unpublished = buildPlayerMatch({ match_order: 2, official_result: null });
    const finalResult = getFinalResult(
      buildTeamMatch({ player_matches: [buildPlayerMatch(), unpublished] }),
    );

    expect(finalResult?.rows.map((row) => row.order)).toEqual([1]);
  });
});
