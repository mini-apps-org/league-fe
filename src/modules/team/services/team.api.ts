import { BaseAPI, withQuery } from '@/shared/services/api.base';
import type { ApiEnvelope, ApiPage } from '@/shared/types/api';

import { TEAM_ENDPOINTS } from './team.endpoint';
import type {
  BulkDeleteTeamsResult,
  CreateTeamInput,
  RosterConfirmation,
  RosterEntryKey,
  RosterEvent,
  RosterListParams,
  RosterPlayer,
  Team,
  TeamListParams,
  TeamOption,
  TransferRosterPlayerInput,
  UpdateTeamInput,
} from './team.type';

// league-be stores team codes upper case and accepts either; normalising here keeps every
// caller's duplicate check and display in step with what the server keeps.
const normaliseTeamCode = (teamCode: string): string => {
  return teamCode.trim().toUpperCase();
};

const rosterPlayerURL = (rosterEntry: RosterEntryKey): string => {
  return withQuery(`${TEAM_ENDPOINTS.TEAMS_ROSTER}/${rosterEntry.teamId}/${rosterEntry.playerId}`, {
    division_id: rosterEntry.divisionId,
  });
};

class BaseTeamsAPI extends BaseAPI {
  // `cursor` is the previous page's metadata.next_cursor, valid only with the same filters
  // and sort; '' asks for the first page.
  async fetchTeams(params: TeamListParams, cursor: string): Promise<ApiPage<Team>> {
    return this.get<ApiPage<Team>>(TEAM_ENDPOINTS.TEAMS, { ...params, cursor });
  }

  // Every team of one division, unpaged, for pickers.
  async fetchTeamOptions(divisionId: string): Promise<TeamOption[]> {
    const { data } = await this.get<ApiEnvelope<TeamOption[]>>(TEAM_ENDPOINTS.TEAMS, {
      division_id: divisionId,
    });

    return data;
  }

  async fetchTeam(teamId: string): Promise<Team> {
    const { data } = await this.get<ApiEnvelope<Team>>(`${TEAM_ENDPOINTS.TEAMS}/${teamId}`);

    return data;
  }

  async createTeam(input: CreateTeamInput): Promise<Team> {
    const { data } = await this.post<ApiEnvelope<Team>>(TEAM_ENDPOINTS.TEAMS, {
      ...input,
      team_code: normaliseTeamCode(input.team_code),
    });

    return data;
  }

  async updateTeam(teamId: string, input: UpdateTeamInput): Promise<Team> {
    const body =
      input.team_code === undefined
        ? input
        : { ...input, team_code: normaliseTeamCode(input.team_code) };
    const { data } = await this.patch<ApiEnvelope<Team>>(`${TEAM_ENDPOINTS.TEAMS}/${teamId}`, body);

    return data;
  }

  // 204. Frees the team's players; fixtures and results stay.
  async deleteTeam(teamId: string): Promise<void> {
    await this.delete<void>(`${TEAM_ENDPOINTS.TEAMS}/${teamId}`);
  }

  // 204. Only after deleteTeam, and only for a team with no matches; otherwise a 409.
  async deleteTeamPermanently(teamId: string): Promise<void> {
    await this.delete<void>(`${TEAM_ENDPOINTS.TEAMS}/${teamId}/permanent`);
  }

  // Best effort: a 200 even when some ids fail, each failure carrying the single delete's error.
  async bulkDeleteTeams(teamIds: string[]): Promise<BulkDeleteTeamsResult> {
    const { data } = await this.delete<ApiEnvelope<BulkDeleteTeamsResult>>(TEAM_ENDPOINTS.TEAMS, {
      data: { ids: teamIds },
    });

    return data;
  }

  async bulkDeleteTeamsPermanently(teamIds: string[]): Promise<BulkDeleteTeamsResult> {
    const { data } = await this.delete<ApiEnvelope<BulkDeleteTeamsResult>>(
      TEAM_ENDPOINTS.TEAMS_PERMANENT,
      { data: { ids: teamIds } },
    );

    return data;
  }

  async fetchRoster(
    teamId: string,
    params: RosterListParams,
    cursor: string,
  ): Promise<ApiPage<RosterPlayer>> {
    return this.get<ApiPage<RosterPlayer>>(`${TEAM_ENDPOINTS.TEAMS_ROSTER}/${teamId}`, {
      ...params,
      cursor,
    });
  }

  async addRosterPlayer(rosterEntry: RosterEntryKey): Promise<RosterPlayer> {
    const url = withQuery(`${TEAM_ENDPOINTS.TEAMS_ROSTER}/${rosterEntry.teamId}`, {
      division_id: rosterEntry.divisionId,
    });
    const { data } = await this.post<ApiEnvelope<RosterPlayer>>(url, {
      player_id: rosterEntry.playerId,
    });

    return data;
  }

  // Closes the player's entry and opens one on the target team in one transaction. The
  // captain cannot be transferred (409).
  async transferRosterPlayer(
    rosterEntry: RosterEntryKey,
    input: TransferRosterPlayerInput,
  ): Promise<RosterPlayer> {
    const { data } = await this.patch<ApiEnvelope<RosterPlayer>>(
      rosterPlayerURL(rosterEntry),
      input,
    );

    return data;
  }

  // 204. The captain cannot be removed (409).
  async removeRosterPlayer(rosterEntry: RosterEntryKey): Promise<void> {
    await this.delete<void>(rosterPlayerURL(rosterEntry));
  }

  // Newest first.
  async fetchRosterHistory(
    teamId: string,
    divisionId: string,
    cursor: string,
  ): Promise<ApiPage<RosterEvent>> {
    return this.get<ApiPage<RosterEvent>>(`${TEAM_ENDPOINTS.TEAMS_ROSTER}/${teamId}/history`, {
      division_id: divisionId,
      cursor,
    });
  }

  // A 404 when the team has not entered the division.
  async fetchRosterConfirmation(teamId: string, divisionId: string): Promise<RosterConfirmation> {
    const { data } = await this.get<ApiEnvelope<RosterConfirmation>>(
      `${TEAM_ENDPOINTS.TEAMS_ROSTER}/${teamId}/confirm`,
      { division_id: divisionId },
    );

    return data;
  }

  // A 400001 when the roster breaks a division rule (player count, skill-level total, unpaid
  // players), a 403005 for anyone but the captain or an operator, a 409 once the session ended.
  async confirmRoster(teamId: string, divisionId: string): Promise<RosterConfirmation> {
    const url = withQuery(`${TEAM_ENDPOINTS.TEAMS_ROSTER}/${teamId}/confirm`, {
      division_id: divisionId,
    });
    const { data } = await this.patch<ApiEnvelope<RosterConfirmation>>(url);

    return data;
  }
}

export const TeamsAPI = new BaseTeamsAPI();
