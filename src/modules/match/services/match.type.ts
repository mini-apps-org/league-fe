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

export interface Season {
  id: string;
  name: string;
  isActive: boolean;
}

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

export interface TeamMatchDetail extends TeamMatchSummary {
  divisionId: string;
  skillLevelCap: number;
  submittedAt: string | null;
  homeRoster: RosterPlayer[];
  awayRoster: RosterPlayer[];
  matches: IndividualMatch[];
  // Decided server-side: admin, or the captain of one of these two teams. The UI must not
  // re-derive "captain owns this night" — the backend already knows, and a hidden button is
  // not a permission check.
  viewerCanManage: boolean;
  viewerSide: Side | null;
}

export interface AvailablePlayer {
  playerId: string;
  memberId: string;
  fullName: string;
  skillLevel: number;
  canPutUp: boolean;
  blockReason: PutUpBlockReason | null;
}

export interface PutUpInput {
  matchOrder: number;
  side: Side;
  playerId: string;
}

export interface ResultInput {
  homeGames: number;
  awayGames: number;
  innings: number;
  homeDefShots: number;
  awayDefShots: number;
}

export interface Player {
  id: string;
  memberId: string;
  fullName: string;
  skillLevel: number;
  isPaid: boolean;
  teamId: string | null;
  teamNumber: string | null;
}

export interface SkillLevelChange {
  id: number;
  oldSkillLevel: number;
  newSkillLevel: number;
  reason: string | null;
  changedByName: string | null;
  changedAt: string;
}

export interface SkillLevelInput {
  newSkillLevel: number;
  reason: string;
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
  created_at: string;
  updated_at: string;
}

export interface UpdateFirstPutUpInput {
  first_put_up_side: MatchSide;
}
