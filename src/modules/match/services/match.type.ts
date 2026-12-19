// TEMPORARY: generate these from league-be's swagger with openapi-typescript once phase 3
// ships the endpoints, then delete this file. Do not hand-maintain it beyond that point.
// Payload fields are camelCase; only the envelope's own fields are snake_case.

import type { VenueOption } from '@/modules/session';
import type { TeamOption } from '@/modules/team';

export type Side = 'home' | 'away';

export type TeamMatchStatus = 'scheduled' | 'in_progress' | 'submitted';

export type IndividualMatchStatus = 'pending' | 'complete';

// Returned by put_up_block_reason(). Switch on these, never on prose.
export type PutUpBlockReason =
  'would_break_23' | 'already_put_up' | 'not_on_roster' | 'side_complete';

export interface TeamMatchSummary {
  id: string;
  weekNo: number;
  scheduledAt: string;
  status: TeamMatchStatus;
  homeTeam: TeamOption;
  awayTeam: TeamOption;
  venue: VenueOption | null;
  homePoints: number;
  awayPoints: number;
}

// One row of player_division_stats.
export interface RosterPlayer {
  playerId: string;
  memberId: string;
  fullName: string;
  skillLevel: number;
  isPaid: boolean;
  matchesPlayed: number;
  matchesWon: number;
  totalPoints: number;
}

// Skill levels and races are the snapshot taken at put-up, never the player's live level.
export interface IndividualMatch {
  id: string;
  matchOrder: number;
  firstPutUp: Side;
  status: IndividualMatchStatus;
  homePlayerId: string | null;
  awayPlayerId: string | null;
  homePlayerName: string | null;
  awayPlayerName: string | null;
  homeSkillLevel: number | null;
  awaySkillLevel: number | null;
  homeRace: number | null;
  awayRace: number | null;
  homeGames: number;
  awayGames: number;
  innings: number | null;
  homeDefShots: number;
  awayDefShots: number;
  homePoints: number;
  awayPoints: number;
}

// league-be's `matches` package, snake_case like its other packages. The camelCase types above
// are the old draft; phase 1 of the scorekeeping plan replaces them.

export type MatchSide = 'HOME' | 'AWAY';

// league-be's TeamMatchStatus. Named apart from the draft's lowercase TeamMatchStatus above,
// which the schedule and admin screens still read.
export type TeamMatchState = 'SCHEDULED' | 'IN_PROGRESS' | 'PENDING_VERIFICATION' | 'PUBLISHED';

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
  status: TeamMatchState;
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
  created_at: string;
  updated_at: string;
}

export type PlayerMatchState = 'IN_PROGRESS' | 'PUBLISHED';

// One player against one player, created by the put-up Confirm with both players. Skill
// levels and races are the snapshot taken then. Rows from before the put-up flow may lack a
// player, hence the nulls.
export interface PlayerMatch {
  id: string;
  match_order: number;
  first_put_up: MatchSide;
  status: PlayerMatchState;
  home_player_id: string | null;
  home_player_name: string | null;
  home_skill_level: number | null;
  home_race: number | null;
  away_player_id: string | null;
  away_player_name: string | null;
  away_skill_level: number | null;
  away_race: number | null;
  // Whether each team has sent its result for this match.
  home_team_submitted: boolean;
  away_team_submitted: boolean;
  updated_at: string;
}

// One team's finished result of one player match. league-be computes the points.
export interface SubmitPlayerMatchResultInput {
  home_games: number;
  away_games: number;
  innings: number;
  home_def_shots: number;
  away_def_shots: number;
  // The version this phone scores with, from the claim or the take-over. A stale one is 409004.
  scorekeeper_version: number;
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
  candidates: PutUpCandidate[];
}
