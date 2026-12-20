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

export interface RosterEntry {
  playerId: string;
  fullName: string;
  skillLevel: number;
}
