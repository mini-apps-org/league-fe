import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope } from '@/shared/types/api';

import { MATCH_ENDPOINTS } from './match.endpoint';
import type { TeamMatch, UpdateFirstPutUpInput } from './match.type';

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
