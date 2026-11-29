import { toBulkItemApiError } from '@/lib/errors';
import type { ApiEnvelope, ApiPage } from '@/types/api';
import type {
  AdminTeamMatch,
  AdminTeamMatchDetail,
  Division,
  IndividualMatch,
  IndividualMatchPatch,
  RosterEntry,
  TeamMatchFilters,
  TeamMatchInput,
  TeamMatchPatch,
  VenueOption,
} from '@/types/league';
import type {
  BulkDeleteSessionsResult,
  CreateSessionInput,
  Session,
  SessionListParams,
  SessionPageRequest,
  SessionWeek,
  UpdateSessionInput,
} from '@/types/sessions';

import { BaseAPI } from './baseAPI';
import { ENDPOINTS } from './endpoints';

// league-be's maximum page size for GET /sessions.
const SESSION_PAGE_LIMIT_MAX = 200;

class BaseLeagueAdminAPI extends BaseAPI {
  // `cursor` is the previous page's metadata.next_cursor, valid only with the same filters
  // and sort; absent asks for the first page.
  async fetchSessionPage(
    params: SessionListParams,
    page: SessionPageRequest,
  ): Promise<ApiPage<Session>> {
    return this.get<ApiPage<Session>>(ENDPOINTS.SESSIONS, { ...params, ...page });
  }

  // Every matching session, for the views that count or search across all of them: the stats,
  // the nav badge and the form's duplicate-name check. The table pages with fetchSessionPage.
  async fetchSessions(params: SessionListParams): Promise<Session[]> {
    const sessions: Session[] = [];
    let cursor: string | undefined;

    do {
      const page = await this.fetchSessionPage(params, { cursor, limit: SESSION_PAGE_LIMIT_MAX });
      sessions.push(...page.data);
      cursor = page.metadata.next_cursor;
    } while (cursor !== undefined);

    return sessions;
  }

  async fetchSession(sessionId: string): Promise<Session> {
    const { data } = await this.get<ApiEnvelope<Session>>(`${ENDPOINTS.SESSIONS}/${sessionId}`);

    return data;
  }

  async createSession(input: CreateSessionInput): Promise<Session> {
    const { data } = await this.post<ApiEnvelope<Session>>(ENDPOINTS.SESSIONS, input);

    return data;
  }

  async updateSession(sessionId: string, input: UpdateSessionInput): Promise<Session> {
    const { data } = await this.patch<ApiEnvelope<Session>>(
      `${ENDPOINTS.SESSIONS}/${sessionId}`,
      input,
    );

    return data;
  }

  // A soft delete: league-be hides the session and keeps its divisions, teams and matches.
  // league-be only deletes in bulk, and answers 200 even when the one id failed, so the
  // failure is raised here and callers keep seeing an ApiRequestError.
  async deleteSession(sessionId: string): Promise<void> {
    const { data } = await this.delete<ApiEnvelope<BulkDeleteSessionsResult>>(ENDPOINTS.SESSIONS, {
      data: { ids: [sessionId] },
    });

    const [failure] = data.failed;
    if (failure !== undefined) {
      throw toBulkItemApiError(failure);
    }
  }

  async fetchSessionWeeks(sessionId: string): Promise<SessionWeek[]> {
    const { data } = await this.get<ApiEnvelope<SessionWeek[]>>(
      `${ENDPOINTS.SESSIONS}/${sessionId}/weeks`,
    );

    return data;
  }

  async fetchSessionDivisions(sessionId: string): Promise<Division[]> {
    const { data } = await this.get<ApiEnvelope<Division[]>>(ENDPOINTS.DIVISIONS, {
      session_id: sessionId,
    });

    return data;
  }

  async fetchRoster(teamId: string): Promise<RosterEntry[]> {
    const { data } = await this.get<ApiEnvelope<RosterEntry[]>>(
      `${ENDPOINTS.TEAMS}/${teamId}/roster`,
    );

    return data;
  }

  async fetchVenues(): Promise<VenueOption[]> {
    const { data } = await this.get<ApiEnvelope<VenueOption[]>>(ENDPOINTS.VENUES);

    return data;
  }

  async fetchTeamMatches(filters: TeamMatchFilters): Promise<AdminTeamMatch[]> {
    const { data } = await this.get<ApiEnvelope<AdminTeamMatch[]>>(ENDPOINTS.TEAM_MATCHES, {
      session_id: filters.sessionId,
      week_no: filters.weekNo,
      division_id: filters.divisionId,
      team_id: filters.teamId,
      status: filters.status,
      sort: filters.sort,
    });

    return data;
  }

  async fetchTeamMatch(teamMatchId: string): Promise<AdminTeamMatchDetail> {
    const { data } = await this.get<ApiEnvelope<AdminTeamMatchDetail>>(
      `${ENDPOINTS.TEAM_MATCHES}/${teamMatchId}`,
    );

    return data;
  }

  async createTeamMatch(input: TeamMatchInput): Promise<AdminTeamMatchDetail> {
    const { data } = await this.post<ApiEnvelope<AdminTeamMatchDetail>>(ENDPOINTS.TEAM_MATCHES, {
      divisionId: input.divisionId,
      weekNo: input.weekNo,
      homeTeamId: input.homeTeamId,
      awayTeamId: input.awayTeamId,
      venueId: input.venueId,
      scheduledAt: input.scheduledAt,
    });

    return data;
  }

  async updateTeamMatch(teamMatchId: string, patch: TeamMatchPatch): Promise<AdminTeamMatchDetail> {
    const { data } = await this.patch<ApiEnvelope<AdminTeamMatchDetail>>(
      `${ENDPOINTS.TEAM_MATCHES}/${teamMatchId}`,
      {
        weekNo: patch.weekNo,
        homeTeamId: patch.homeTeamId,
        awayTeamId: patch.awayTeamId,
        venueId: patch.venueId,
        scheduledAt: patch.scheduledAt,
        status: patch.status,
      },
    );

    return data;
  }

  async deleteTeamMatch(teamMatchId: string): Promise<void> {
    await this.delete<void>(`${ENDPOINTS.TEAM_MATCHES}/${teamMatchId}`);
  }

  // Render the response, not the input: the server snapshots skill levels and races and
  // computes the points.
  async updateIndividualMatch(
    individualMatchId: string,
    patch: IndividualMatchPatch,
  ): Promise<IndividualMatch> {
    const { data } = await this.patch<ApiEnvelope<IndividualMatch>>(
      `${ENDPOINTS.INDIVIDUAL_MATCHES}/${individualMatchId}`,
      {
        homePlayerId: patch.homePlayerId,
        awayPlayerId: patch.awayPlayerId,
        homeGames: patch.homeGames,
        awayGames: patch.awayGames,
        innings: patch.innings,
        homeDefShots: patch.homeDefShots,
        awayDefShots: patch.awayDefShots,
        status: patch.status,
      },
    );

    return data;
  }

  // DELETE resets the row to pending rather than removing it: a night always has five.
  async resetIndividualMatch(individualMatchId: string): Promise<void> {
    await this.delete<void>(`${ENDPOINTS.INDIVIDUAL_MATCHES}/${individualMatchId}`);
  }
}

export const LeagueAdminAPI = new BaseLeagueAdminAPI();
