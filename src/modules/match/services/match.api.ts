import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope } from '@/shared/types/api';

import { MATCH_ENDPOINTS } from './match.endpoint';
import type {
  PlayerMatch,
  PutUpCandidates,
  PutUpPlayerMatchInput,
  SubmitPlayerMatchResultInput,
  TeamMatch,
  UpdateFirstPutUpInput,
} from './match.type';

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

  // One team's active roster for its next put-up. The phone putting up loads both teams'.
  // 403 when the caller is on neither roster.
  async fetchPutUpCandidates(teamMatchId: string, teamId: string): Promise<PutUpCandidates> {
    const { data } = await this.get<ApiEnvelope<PutUpCandidates>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/put-up-candidates`,
      { team_id: teamId },
    );

    return data;
  }

  // Claims the put-up lock for 60 s, or renews it for its holder. 409001 while someone else
  // holds a live one.
  async claimPutUpLock(teamMatchId: string): Promise<TeamMatch> {
    const { data } = await this.put<ApiEnvelope<TeamMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/put-up-lock`,
    );

    return data;
  }

  // Releases the caller's lock; a no-op when they do not hold it.
  async releasePutUpLock(teamMatchId: string): Promise<TeamMatch> {
    const { data } = await this.put<ApiEnvelope<TeamMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/put-up-lock/release`,
    );

    return data;
  }

  // The put-up Confirm: both players at once, by the lock holder. league-be releases the lock.
  async putUpPlayerMatch(
    teamMatchId: string,
    matchOrder: number,
    input: PutUpPlayerMatchInput,
  ): Promise<PlayerMatch> {
    const { data } = await this.put<ApiEnvelope<PlayerMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/player-matches/${matchOrder}/put-up`,
      input,
    );

    return data;
  }

  // The caller's team's result of one player match, into that team's submission. Sending it
  // again replaces it until the submission locks (409001).
  async submitPlayerMatchResult(
    teamMatchId: string,
    matchOrder: number,
    input: SubmitPlayerMatchResultInput,
  ): Promise<PlayerMatch> {
    const { data } = await this.put<ApiEnvelope<PlayerMatch>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/submission/player-matches/${matchOrder}`,
      input,
    );

    return data;
  }
}

export const MatchesAPI = new BaseMatchesAPI();
