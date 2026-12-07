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
