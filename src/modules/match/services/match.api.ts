import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope } from '@/shared/types/api';

import { MATCH_ENDPOINTS } from './match.endpoint';
import type {
  PlayerMatch,
  PutUpCandidates,
  PutUpPlayerMatchInput,
  Scorekeeper,
  ScorekeeperList,
  SubmitPlayerMatchResultInput,
  TakeoverRequest,
  TeamMatch,
  UpdateFirstPutUpInput,
  UpdateTakeoverRequestInput,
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

  // The caller's team's result of one player match, into that team's submission, by the
  // match's scorekeeper. Sending it again replaces it until the submission locks (409001);
  // a phone that lost control gets 409004.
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

  // The caller's team's scorekeeper of matches 1 to 5. league-be auto-grants the take-over
  // requests nobody answered in time before it answers.
  async fetchScorekeepers(teamMatchId: string): Promise<ScorekeeperList> {
    const { data } = await this.get<ApiEnvelope<ScorekeeperList>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/scorekeepers`,
    );

    return data;
  }

  // Makes the caller the scorekeeper of a match nobody holds; a no-op for its holder. 409002
  // while a teammate holds it.
  async claimScorekeeper(teamMatchId: string, matchOrder: number): Promise<Scorekeeper> {
    const { data } = await this.post<ApiEnvelope<Scorekeeper>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/player-matches/${matchOrder}/scorekeeper/claim`,
    );

    return data;
  }

  // Asks the scorekeeper for control: 20 s to release or decline, then auto-granted. 409005
  // while a request is pending, 409003 when nobody holds the match.
  async createTakeoverRequest(teamMatchId: string, matchOrder: number): Promise<TakeoverRequest> {
    const { data } = await this.post<ApiEnvelope<TakeoverRequest>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/player-matches/${matchOrder}/takeover-requests`,
    );

    return data;
  }

  async fetchTakeoverRequest(teamMatchId: string, requestId: string): Promise<TakeoverRequest> {
    const { data } = await this.get<ApiEnvelope<TakeoverRequest>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/takeover-requests/${requestId}`,
    );

    return data;
  }

  // RELEASE (with the draft) or DECLINE by the scorekeeper; CANCEL or HANDOFF_RECEIVED by the
  // requester. 409006 once the request has ended.
  async updateTakeoverRequest(
    teamMatchId: string,
    requestId: string,
    input: UpdateTakeoverRequestInput,
  ): Promise<TakeoverRequest> {
    const { data } = await this.patch<ApiEnvelope<TakeoverRequest>>(
      `${MATCH_ENDPOINTS.TEAM_MATCHES}/${teamMatchId}/takeover-requests/${requestId}`,
      input,
    );

    return data;
  }
}

export const MatchesAPI = new BaseMatchesAPI();
