import { TEAM_ENDPOINTS } from '@/modules/team';
import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope, ApiPage } from '@/shared/types/api';
import { toBulkItemApiError } from '@/shared/utils/errors';

import { SESSION_ENDPOINTS } from './session.endpoint';
import type { RosterEntry, VenueOption } from './session.type';
import type {
  BulkDeleteSessionsResult,
  CreateSessionInput,
  Session,
  SessionListParams,
  SessionPageRequest,
  SessionWeek,
  UpdateSessionInput,
} from './session.type';

// league-be's maximum page size for GET /sessions.
const SESSION_PAGE_LIMIT_MAX = 200;

class BaseLeagueAdminAPI extends BaseAPI {
  // `cursor` is the previous page's metadata.next_cursor, valid only with the same filters
  // and sort; absent asks for the first page.
  async fetchSessionPage(
    params: SessionListParams,
    page: SessionPageRequest,
  ): Promise<ApiPage<Session>> {
    return this.get<ApiPage<Session>>(SESSION_ENDPOINTS.SESSIONS, { ...params, ...page });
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
    const { data } = await this.get<ApiEnvelope<Session>>(
      `${SESSION_ENDPOINTS.SESSIONS}/${sessionId}`,
    );

    return data;
  }

  async createSession(input: CreateSessionInput): Promise<Session> {
    const { data } = await this.post<ApiEnvelope<Session>>(SESSION_ENDPOINTS.SESSIONS, input);

    return data;
  }

  async updateSession(sessionId: string, input: UpdateSessionInput): Promise<Session> {
    const { data } = await this.patch<ApiEnvelope<Session>>(
      `${SESSION_ENDPOINTS.SESSIONS}/${sessionId}`,
      input,
    );

    return data;
  }

  // A soft delete: league-be hides the session and keeps its divisions, teams and matches.
  // league-be only deletes in bulk, and answers 200 even when the one id failed, so the
  // failure is raised here and callers keep seeing an ApiRequestError.
  async deleteSession(sessionId: string): Promise<void> {
    const { data } = await this.delete<ApiEnvelope<BulkDeleteSessionsResult>>(
      SESSION_ENDPOINTS.SESSIONS,
      {
        data: { ids: [sessionId] },
      },
    );

    const [failure] = data.failed;
    if (failure !== undefined) {
      throw toBulkItemApiError(failure);
    }
  }

  async fetchSessionWeeks(sessionId: string): Promise<SessionWeek[]> {
    const { data } = await this.get<ApiEnvelope<SessionWeek[]>>(
      `${SESSION_ENDPOINTS.SESSIONS}/${sessionId}/weeks`,
    );

    return data;
  }

  async fetchRoster(teamId: string): Promise<RosterEntry[]> {
    const { data } = await this.get<ApiEnvelope<RosterEntry[]>>(
      `${TEAM_ENDPOINTS.TEAMS}/${teamId}/roster`,
    );

    return data;
  }

  async fetchVenues(): Promise<VenueOption[]> {
    const { data } = await this.get<ApiEnvelope<VenueOption[]>>(SESSION_ENDPOINTS.VENUES);

    return data;
  }
}

export const LeagueAdminAPI = new BaseLeagueAdminAPI();
