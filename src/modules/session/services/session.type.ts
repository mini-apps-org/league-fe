import type {
  IndividualMatch,
  IndividualMatchStatus,
  TeamMatchStatus,
  TeamMatchSummary,
} from '@/modules/match';

// Mirrors league-be's internal/sessions DTOs, snake_case as they arrive on the wire.

export type SessionType = 'SPRING' | 'SUMMER' | 'FALL';

// Uppercase, unlike the match statuses: league-be's league_sessions CHECK uses these spellings.
export type SessionStatus = 'DRAFT' | 'IN_PROGRESS' | 'COMPLETE' | 'CANCELLED';

export type SessionSortField = 'name' | 'starts_on' | 'session_year';
export type SessionSort = SessionSortField | `-${SessionSortField}`;

export interface Session {
  id: string;
  league_id: string;
  name: string;
  session_type: SessionType;
  session_year: number;
  // ISO dates (YYYY-MM-DD): DATE columns, no time or zone.
  starts_on: string;
  ends_on: string;
  status: SessionStatus;
  is_active: boolean;
  // Derived by the server: distinct week_no across the session's team matches.
  week_count: number;
  has_submitted_results: boolean;
  created_at: string;
  updated_at: string;
}

// A week is not a table: it is the distinct team_matches.week_no values across the session.
export interface SessionWeek {
  week_no: number;
  match_count: number;
  submitted_count: number;
  first_scheduled_at: string;
}

// Filters are ANDed; an empty one is not sent.
export interface SessionListParams {
  q?: string;
  session_type?: SessionType;
  session_year?: number;
  status?: SessionStatus;
  sort?: SessionSort;
}

export interface SessionPageRequest {
  cursor?: string;
  limit: number;
}

export interface CreateSessionInput {
  name: string;
  session_type: SessionType;
  session_year: number;
  starts_on: string;
  ends_on: string;
  status?: SessionStatus;
  is_active?: boolean;
}

// A partial update: an absent field is left unchanged.
export type UpdateSessionInput = Partial<CreateSessionInput>;

// Always a 200: every requested id lands in exactly one of the two lists.
export interface BulkDeleteSessionsResult {
  deleted_ids: string[];
  failed: BulkDeleteSessionFailure[];
}

export interface BulkDeleteSessionFailure {
  id: string;
  code: number;
  message: string;
}

// Admin team-match payloads are camelCase, unlike the session DTOs above.

export interface VenueOption {
  id: string;
  name: string;
}

export type TeamMatchSort = 'week_no' | '-week_no' | 'scheduled_at' | '-scheduled_at';

export interface DivisionSummary {
  id: string;
  name: string;
}

export interface AdminTeamMatch extends TeamMatchSummary {
  sessionId: string;
  division: DivisionSummary;
}

// Always five rows, ordered by matchOrder: the server creates them with the team match.
export interface AdminTeamMatchDetail extends AdminTeamMatch {
  individualMatches: IndividualMatch[];
}

export interface TeamMatchInput {
  divisionId: string;
  weekNo: number;
  homeTeamId: string;
  awayTeamId: string;
  venueId?: string | null;
  scheduledAt: string;
}

export type TeamMatchPatch = Partial<Omit<TeamMatchInput, 'divisionId'>> & {
  status?: TeamMatchStatus;
};

export interface TeamMatchFilters {
  sessionId: string;
  weekNo?: number;
  divisionId?: string;
  // Matches the team on either side, home or away.
  teamId?: string;
  status?: TeamMatchStatus;
  sort?: TeamMatchSort;
}

// No points field: the server computes them, and the snapshots, from what is sent here.
export interface IndividualMatchPatch {
  homePlayerId?: string | null;
  awayPlayerId?: string | null;
  homeGames?: number;
  awayGames?: number;
  innings?: number | null;
  homeDefShots?: number;
  awayDefShots?: number;
  status?: IndividualMatchStatus;
}

export interface RosterEntry {
  playerId: string;
  fullName: string;
  skillLevel: number;
}
