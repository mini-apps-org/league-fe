// league-be's `matches` package, snake_case like its other packages.

export type MatchSide = 'HOME' | 'AWAY';

export type TeamMatchStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'PENDING_VERIFICATION' | 'PUBLISHED';

export interface TeamMatch {
  id: string;
  division_id: string;
  week_no: number;
  home_team_id: string;
  home_team_name: string;
  away_team_id: string;
  away_team_name: string;
  venue_id: string | null;
  scheduled_at: string;
  status: TeamMatchStatus;
  // null until the coin flip is saved.
  first_put_up_side: MatchSide | null;
  first_put_up_set_by: string | null;
  first_put_up_set_at: string | null;
  // The side that puts up first in Match 1 to 5; null until the coin flip is saved.
  put_up_order: MatchSide[] | null;
  // The put-up lock: who is putting up on their phone, until when. All null when nobody is,
  // including once the lock has run out.
  put_up_locked_by: string | null;
  put_up_locked_by_name: string | null;
  put_up_locked_until: string | null;
  // The player matches put up so far, in match order.
  player_matches: PlayerMatch[];
  // The caller's team in this night; null when they are on neither roster.
  viewer_side: MatchSide | null;
  // The last player match reset back to put-up, and the side that reset it; null when none was.
  last_reset: LastReset | null;
  // Players who already played, asked to play a match again, with their answers: one per player
  // asked per match, in match order.
  replay_requests: ReplayRequest[];
  // When the League Operator published the result; null until PUBLISHED.
  published_at: string | null;
  // The official team points; null until PUBLISHED.
  result: TeamMatchResult | null;
  created_at: string;
  updated_at: string;
}

// The official team points of a published night. Total is subtotal plus bonus.
export interface TeamMatchResult {
  home_subtotal: number;
  away_subtotal: number;
  home_bonus: number;
  away_bonus: number;
  home_total: number;
  away_total: number;
}

export type PlayerMatchStatus = 'IN_PROGRESS' | 'PUBLISHED';

// PLAYED, or forfeited at put-up by the side named: that side's player is null.
export type PlayerMatchOutcome = 'PLAYED' | 'FORFEIT_HOME' | 'FORFEIT_AWAY';

export interface LastReset {
  match_order: number;
  side: MatchSide | null;
  reset_at: string;
}

// The put-up phone records the answer as it asks, so a request never waits.
export type ReplayRequestStatus = 'AGREED' | 'DECLINED';

export interface ReplayRequest {
  id: string;
  player_id: string;
  player_name: string;
  match_order: number;
  status: ReplayRequestStatus;
  updated_at: string;
}

export interface PlayerMatchPoints {
  home_points: number;
  away_points: number;
}

// One player against one player, created by the put-up Confirm with both players. Skill
// levels and races are the snapshot taken then. Rows from before the put-up flow may lack a
// player, hence the nulls.
export interface PlayerMatch {
  id: string;
  match_order: number;
  first_put_up_side: MatchSide;
  status: PlayerMatchStatus;
  outcome: PlayerMatchOutcome;
  home_player_id: string | null;
  home_player_name: string | null;
  home_skill_level: number | null;
  home_race: number | null;
  away_player_id: string | null;
  away_player_name: string | null;
  away_skill_level: number | null;
  away_race: number | null;
  // Whether each team has sent its result for this match.
  is_home_result_submitted: boolean;
  is_away_result_submitted: boolean;
  // The points in the caller's team's sent result; null until it is sent.
  viewer_team_points: PlayerMatchPoints | null;
  // The official result, the same for every caller; null until this player match is PUBLISHED.
  official_result: PlayerMatchOfficialResult | null;
  updated_at: string;
}

// The agreed result of one player match, copied at publish. Points are without the bonus, which
// is the team's (TeamMatchResult).
export interface PlayerMatchOfficialResult {
  home_games: number;
  away_games: number;
  home_points: number;
  away_points: number;
  total_innings: number | null;
  lag_winner_side: MatchSide | null;
}

// One team's finished result of one player match. league-be computes the points.
export interface SubmitPlayerMatchResultInput {
  home_games: number;
  away_games: number;
  // The match's innings: one ends when the player who did not break hands the table back.
  total_innings: number;
  // Each player's innings in the match: visits to the table, the break visit not counted
  // unless the rack ended on it.
  home_innings: number;
  away_innings: number;
  home_def_shots: number;
  away_def_shots: number;
  // Time-outs each player took in the whole match.
  home_timeouts: number;
  away_timeouts: number;
  // The version this phone scores with, from the claim or the take-over. A stale one is 409004.
  scorekeeper_version: number;
  lag_winner_side: MatchSide | null;
  // The racks in the order they were played; each side won as many as its games.
  racks: SubmittedRack[];
}

export interface SubmittedRack {
  rack_no: number;
  breaker_side: MatchSide;
  winner_side: MatchSide;
  outcome: RackOutcomeCode | null;
  total_innings: number;
  home_innings: number;
  away_innings: number;
  home_def_shots: number;
  away_def_shots: number;
}

export type RackOutcomeCode =
  'MAKE_8' | 'BREAK_AND_RUN' | 'EIGHT_ON_BREAK' | 'EARLY_8' | 'SCRATCH_ON_8' | 'WRONG_POCKET_8';

// The caller's team's sent version of one player match.
export interface SubmissionPlayerMatch {
  match_order: number;
  outcome: PlayerMatchOutcome;
  lag_winner_side: MatchSide | null;
  home_games: number;
  away_games: number;
  total_innings: number | null;
  home_innings: number;
  away_innings: number;
  home_def_shots: number;
  away_def_shots: number;
  // 0 for a result sent before time-outs were.
  home_timeouts: number;
  away_timeouts: number;
  home_points: number;
  away_points: number;
  racks: SubmittedRack[];
  updated_at: string;
}

// A player who already played: will they play this match too?
export interface UpsertReplayRequestInput {
  player_id: string;
  is_agreed: boolean;
}

export interface ForfeitPlayerMatchInput {
  forfeiting_side: MatchSide;
  // The other side's put-up player, credited with the win.
  winner_player_id: string;
}

export type TakeoverRequestStatus =
  'PENDING' | 'RELEASED' | 'DECLINED' | 'AUTO_GRANTED' | 'CANCELLED';

export type TakeoverDecision = 'RELEASE' | 'DECLINE' | 'CANCEL' | 'HANDOFF_RECEIVED';

export interface PendingTakeover {
  id: string;
  requested_by: string;
  requested_by_name: string;
  from_version: number;
  expires_at: string;
}

// Who scores one player match for the caller's team. Every scorekeeper field is null while
// nobody has claimed it.
export interface Scorekeeper {
  match_order: number;
  scorekeeper_user_id: string | null;
  scorekeeper_name: string | null;
  version: number | null;
  claimed_at: string | null;
  last_seen_at: string | null;
  pending_takeover: PendingTakeover | null;
}

export interface ScorekeeperList {
  team_id: string;
  // league-be's clock: count down from expires_at - server_time, not from the phone's clock.
  server_time: string;
  scorekeepers: Scorekeeper[];
}

export interface TakeoverRequest {
  id: string;
  match_order: number;
  requested_by: string;
  requested_by_name: string;
  from_version: number;
  status: TakeoverRequestStatus;
  expires_at: string;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
  // The match's version now; after RELEASED or AUTO_GRANTED the requester scores with it.
  scorekeeper_version: number | null;
  // Sent only to the requester, while RELEASED and not yet received.
  handoff_draft: unknown;
  handoff_schema_version: number | null;
  handoff_delivered_at: string | null;
  server_time: string;
}

export interface UpdateTakeoverRequestInput {
  decision: TakeoverDecision;
  // RELEASE only.
  draft?: object;
  schema_version?: number;
}

export interface PutUpPlayerMatchInput {
  home_player_id: string;
  away_player_id: string;
}

export interface UpdateFirstPutUpInput {
  first_put_up_side: MatchSide;
}

// One active roster player for one put-up step, as league-be judges it at that moment.
export interface PutUpCandidate {
  player_id: string;
  member_id: string;
  full_name: string;
  skill_level: number;
  // The matches tonight this player is already in, ascending; empty when they have not played.
  played_match_orders: number[];
}

export interface PutUpCandidates {
  // No player who has not played tonight can be put up. Players who already played then
  // unlock (one plays twice), or the team forfeits the match.
  is_short_of_players: boolean;
  // The skill levels the team has put up tonight, and the division's cap on them.
  skill_level_used: number;
  skill_level_cap: number;
  candidates: PutUpCandidate[];
}
