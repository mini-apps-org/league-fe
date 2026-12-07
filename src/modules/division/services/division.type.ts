// league-be's DivisionResponse (GET /divisions, GET /divisions/{id}).

// The division's lifecycle; OPEN means it is taking teams.
export type DivisionStatus = 'DRAFT' | 'OPEN' | 'IN_PLAY' | 'COMPLETED';

// ISO weekday: 1 = Monday … 7 = Sunday.
export type PlayDay = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Division {
  id: string;
  session_id: string;
  session_name: string;
  name: string;
  format: string;
  skill_level_cap: number;
  roster_min_players: number;
  roster_max_players: number;
  // The league night, null until an admin sets it.
  play_day: PlayDay | null;
  // "HH:MM" in the league's local time, never converted to the viewer's zone. Null until set;
  // never set without play_day.
  start_time: string | null;
  // Null: no team limit set.
  max_teams: number | null;
  status: DivisionStatus;
  // Teams in the division that are not deleted.
  team_count: number;
  created_at: string;
  updated_at: string;
}

// What the division pickers need, grouped under the session's name.
export type DivisionOption = Pick<Division, 'id' | 'name' | 'session_id' | 'session_name'>;

export interface DivisionListParams {
  session_id?: string;
  limit?: number;
}

// POST /divisions. A new division starts DRAFT.
export interface CreateDivisionInput {
  session_id: string;
  name: string;
  format: string;
  play_day: PlayDay;
  start_time: string | null;
  max_teams: number | null;
  roster_min_players: number;
  roster_max_players: number;
  skill_level_cap: number;
}

// PATCH /divisions/{id}: only the fields that change. The session never does.
export type UpdateDivisionInput = Partial<Omit<CreateDivisionInput, 'session_id'>> & {
  status?: DivisionStatus;
};

// One player named by a same-night clash 409 (`details.players`).
export interface DivisionClashPlayer {
  id: string;
  full_name: string;
  other_division_id: string;
  other_division_name: string;
}
