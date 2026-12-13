import type { MemberPreview } from '@/modules/auth';
import { PLAYER_ENDPOINTS } from '@/modules/player';
import type { TeamOption } from '@/modules/team';
import { TEAM_ENDPOINTS } from '@/modules/team';
import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope } from '@/shared/types/api';

import { MATCH_ENDPOINTS } from './match.endpoint';
import type {
  AvailablePlayer,
  IndividualMatch,
  Player,
  PutUpInput,
  ResultInput,
  Season,
  Side,
  SkillLevelChange,
  SkillLevelInput,
  TeamMatch,
  TeamMatchDetail,
  TeamMatchSummary,
  UpdateFirstPutUpInput,
} from './match.type';

class BaseLeagueAPI extends BaseAPI {
  async fetchSeasons(): Promise<Season[]> {
    const { data } = await this.get<ApiEnvelope<Season[]>>(MATCH_ENDPOINTS.SEASONS);

    return data;
  }

  // week_no is optional: the schedule fetches the whole list once and derives its chips.
  async fetchFixtures(divisionId: string, weekNo?: number): Promise<TeamMatchSummary[]> {
    const { data } = await this.get<ApiEnvelope<TeamMatchSummary[]>>(MATCH_ENDPOINTS.TEAM_MATCHES, {
      division_id: divisionId,
      week_no: weekNo,
    });

    return data;
  }

  async fetchTeamMatch(teamMatchId: string): Promise<TeamMatchDetail> {
    const { data } = await this.get<ApiEnvelope<TeamMatchDetail>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}`,
    );

    return data;
  }

  // Each row carries can_put_up plus a machine-readable reason. The client never sums skill
  // levels itself: two captains on two phones make any local list stale.
  async fetchAvailablePlayers(
    teamMatchId: string,
    side: Side,
    matchOrder: number,
  ): Promise<AvailablePlayer[]> {
    const { data } = await this.get<ApiEnvelope<AvailablePlayer[]>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/available`,
      { side, match_order: matchOrder },
    );

    return data;
  }

  async putUpPlayer(teamMatchId: string, input: PutUpInput): Promise<IndividualMatch> {
    const { data } = await this.post<ApiEnvelope<IndividualMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/put-up`,
      { matchOrder: input.matchOrder, side: input.side, playerId: input.playerId },
    );

    return data;
  }

  // The triggers score, so render the response, not the local preview from rules.ts.
  async saveResult(individualMatchId: string, input: ResultInput): Promise<IndividualMatch> {
    const { data } = await this.put<ApiEnvelope<IndividualMatch>>(
      `${MATCH_ENDPOINTS.INDIVIDUAL_MATCHES}/${individualMatchId}/result`,
      {
        homeGames: input.homeGames,
        awayGames: input.awayGames,
        innings: input.innings,
        homeDefShots: input.homeDefShots,
        awayDefShots: input.awayDefShots,
      },
    );

    return data;
  }

  async submitNight(teamMatchId: string): Promise<TeamMatchDetail> {
    const { data } = await this.post<ApiEnvelope<TeamMatchDetail>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/submit`,
    );

    return data;
  }

  // For the admin transfer control; plan 3 specified no endpoint.
  async fetchTeams(divisionId: string): Promise<TeamOption[]> {
    const { data } = await this.get<ApiEnvelope<TeamOption[]>>(TEAM_ENDPOINTS.TEAMS, {
      division_id: divisionId,
    });

    return data;
  }

  // Read-only, shown before any write, so a mistyped digit cannot claim someone's record.
  async fetchMemberPreview(memberId: string): Promise<MemberPreview> {
    const { data } = await this.get<ApiEnvelope<MemberPreview>>(MATCH_ENDPOINTS.MEMBERS_PREVIEW, {
      member_id: memberId,
    });

    return data;
  }

  async linkMember(memberId: string): Promise<void> {
    await this.post<void>(MATCH_ENDPOINTS.ME_LINK, { memberId });
  }

  async searchPlayers(query: string): Promise<Player[]> {
    const { data } = await this.get<ApiEnvelope<Player[]>>(PLAYER_ENDPOINTS.PLAYERS, { q: query });

    return data;
  }

  // 204: the admin screen refetches instead of reading a response, because a skill-level
  // change also moves the race previews beside it.
  async changeSkillLevel(playerId: string, input: SkillLevelInput): Promise<void> {
    await this.post<void>(`${PLAYER_ENDPOINTS.PLAYERS}/${playerId}/skill-level`, {
      newSkillLevel: input.newSkillLevel,
      reason: input.reason,
    });
  }

  async fetchSkillLevelHistory(playerId: string): Promise<SkillLevelChange[]> {
    const { data } = await this.get<ApiEnvelope<SkillLevelChange[]>>(
      `${PLAYER_ENDPOINTS.PLAYERS}/${playerId}/skill-level-history`,
    );

    return data;
  }

  async addRosterPlayer(teamId: string, playerId: string): Promise<void> {
    await this.post<void>(`${TEAM_ENDPOINTS.TEAMS}/${teamId}/roster`, { playerId });
  }
}

export const LeagueAPI = new BaseLeagueAPI();

class BaseMatchesAPI extends BaseAPI {
  // 404001 for an unknown id or a deleted division; 400001 for a malformed id.
  async fetchTeamMatch(teamMatchId: string): Promise<TeamMatch> {
    const { data } = await this.get<ApiEnvelope<TeamMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}`,
    );

    return data;
  }

  // Only the side is sent, never the coin. A later save replaces an earlier one until the
  // first player is put up, then 409001. 403005 when the caller is on neither roster.
  async updateFirstPutUp(teamMatchId: string, input: UpdateFirstPutUpInput): Promise<TeamMatch> {
    const { data } = await this.put<ApiEnvelope<TeamMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/first-put-up`,
      input,
    );

    return data;
  }
}

export const MatchesAPI = new BaseMatchesAPI();
