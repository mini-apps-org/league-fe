// Mirrors the proposed league-be /players contract (plans/20261201-1836-team-players-screens/
// players-api-contract.md), snake_case as it arrives on the wire.

export const MIN_SKILL_LEVEL = 2;
export const MAX_SKILL_LEVEL = 7;

export type PlayerSortField = 'full_name' | 'member_id' | 'skill_level' | 'created_at';
export type PlayerSort = PlayerSortField | `-${PlayerSortField}`;

export type PlayerTeamStatus = 'on_team' | 'free_agent';

// One team a player is or was on, within one division.
export interface PlayerTeamRef {
  team_id: string;
  team_code: string;
  team_name: string;
  division_id: string;
  division_name: string;
}

export interface PlayerListItem {
  id: string;
  member_id: string;
  full_name: string;
  skill_level: number;
  is_paid: boolean;
  // A new player is on no team, and league-be may send null or leave the field out.
  active_teams?: PlayerTeamRef[] | null;
  created_at: string;
  updated_at: string;
}

// An active roster place with the player's stats in that division, zero before the first match.
export interface PlayerActiveTeam extends PlayerTeamRef {
  is_captain: boolean;
  joined_at: string;
  matches_played: number;
  matches_won: number;
  total_points: number;
}

// A closed roster place.
export interface PlayerStint extends PlayerTeamRef {
  joined_at: string;
  left_at: string;
}

export interface Player extends Omit<PlayerListItem, 'active_teams'> {
  // Null or missing for a player who is, or was, on no team.
  active_teams?: PlayerActiveTeam[] | null;
  past_stints?: PlayerStint[] | null;
}

// Filters are ANDed; an empty one is not sent.
export interface PlayerListParams {
  q?: string;
  skill_level?: string;
  is_paid?: '' | 'true' | 'false';
  team_status?: '' | PlayerTeamStatus;
  sort?: PlayerSort;
  limit?: number;
}

export interface CreatePlayerInput {
  full_name: string;
  member_id?: string;
  skill_level: number;
  is_paid: boolean;
}

// A partial update: an absent field is left unchanged.
export interface UpdatePlayerInput {
  full_name?: string;
  member_id?: string;
  skill_level?: number;
  skill_level_reason?: string;
  is_paid?: boolean;
}
