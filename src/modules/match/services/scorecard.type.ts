import type { SubmissionPlayerMatch, TeamMatchStatus } from './match.type';

// One team's scorecard of the night: the player matches its scorekeepers sent, and whether its
// captain has submitted it.
export interface TeamMatchSubmission {
  team_id: string;
  // null until the captain submits.
  submitted_by: string | null;
  submitted_at: string | null;
  // True once both captains have submitted; then the scorecard can no longer change.
  is_locked: boolean;
  // In match order, without racks.
  player_matches: SubmissionPlayerMatch[];
}

// Both teams' scorecards, as far as the caller may see them: the other team's only once both
// captains have submitted.
export interface TeamMatchScorecards {
  team_match_id: string;
  status: TeamMatchStatus;
  home_bonus_points: number;
  away_bonus_points: number;
  home_submission: TeamMatchSubmission | null;
  away_submission: TeamMatchSubmission | null;
  // The matches the two scorecards disagree on; null until both are locked.
  differing_match_orders: number[] | null;
}
