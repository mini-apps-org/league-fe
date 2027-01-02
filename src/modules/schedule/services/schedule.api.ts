import { BaseAPI, withQuery } from '@/shared/services/api.base';
import type { ApiEnvelope } from '@/shared/types/api';

import { SCHEDULE_ENDPOINTS } from './schedule.endpoint';
import type {
  CreateMatchInput,
  DeleteMatchInput,
  DivisionNoPlayDate,
  DivisionNoPlayDateInput,
  DivisionSchedule,
  GenerateScheduleInput,
  MatchChecks,
  SessionNoPlayDate,
  SessionNoPlayDatesResult,
  SessionSchedule,
  UpdateMatchInput,
} from './schedule.type';

export interface ScheduleMatchKey {
  divisionId: string;
  matchId: string;
}

const getMatchUrl = ({ divisionId, matchId }: ScheduleMatchKey): string => {
  return `${SCHEDULE_ENDPOINTS.matches(divisionId)}/${matchId}`;
};

class BaseSchedulesAPI extends BaseAPI {
  async fetchSessionSchedules(sessionId: string): Promise<SessionSchedule[]> {
    const { data } = await this.get<ApiEnvelope<SessionSchedule[]>>(
      SCHEDULE_ENDPOINTS.sessionSchedules(sessionId),
    );

    return data;
  }

  // State NONE, never a 404, while the division has no schedule.
  async fetchDivisionSchedule(divisionId: string): Promise<DivisionSchedule> {
    const { data } = await this.get<ApiEnvelope<DivisionSchedule>>(
      SCHEDULE_ENDPOINTS.divisionSchedule(divisionId),
    );

    return data;
  }

  // Replaces the whole draft, manual edits included.
  async generateSchedule(
    divisionId: string,
    input: GenerateScheduleInput,
  ): Promise<DivisionSchedule> {
    const { data } = await this.put<ApiEnvelope<DivisionSchedule>>(
      SCHEDULE_ENDPOINTS.divisionSchedule(divisionId),
      input,
    );

    return data;
  }

  async discardDraft(divisionId: string, version: number): Promise<void> {
    await this.delete<void>(
      withQuery(SCHEDULE_ENDPOINTS.divisionSchedule(divisionId), { version }),
    );
  }

  async publishSchedule(divisionId: string, version: number): Promise<DivisionSchedule> {
    const { data } = await this.put<ApiEnvelope<DivisionSchedule>>(
      SCHEDULE_ENDPOINTS.publish(divisionId),
      { version },
    );

    return data;
  }

  async createMatch(divisionId: string, input: CreateMatchInput): Promise<DivisionSchedule> {
    const { data } = await this.post<ApiEnvelope<DivisionSchedule>>(
      SCHEDULE_ENDPOINTS.matches(divisionId),
      input,
    );

    return data;
  }

  async updateMatch(key: ScheduleMatchKey, input: UpdateMatchInput): Promise<DivisionSchedule> {
    const { data } = await this.patch<ApiEnvelope<DivisionSchedule>>(getMatchUrl(key), input);

    return data;
  }

  async deleteMatch(key: ScheduleMatchKey, input: DeleteMatchInput): Promise<DivisionSchedule> {
    const { data } = await this.delete<ApiEnvelope<DivisionSchedule>>(getMatchUrl(key), {
      data: input,
    });

    return data;
  }

  // Saves nothing: what updateMatch would refuse, or ask a reason for.
  async checkMatchUpdate(key: ScheduleMatchKey, input: UpdateMatchInput): Promise<MatchChecks> {
    const { data } = await this.post<ApiEnvelope<MatchChecks>>(`${getMatchUrl(key)}/checks`, input);

    return data;
  }

  async fetchSessionNoPlayDates(sessionId: string): Promise<SessionNoPlayDate[]> {
    const { data } = await this.get<ApiEnvelope<SessionNoPlayDate[]>>(
      SCHEDULE_ENDPOINTS.sessionNoPlayDates(sessionId),
    );

    return data;
  }

  async replaceSessionNoPlayDates(
    sessionId: string,
    dates: SessionNoPlayDate[],
  ): Promise<SessionNoPlayDatesResult> {
    const { data } = await this.put<ApiEnvelope<SessionNoPlayDatesResult>>(
      SCHEDULE_ENDPOINTS.sessionNoPlayDates(sessionId),
      { dates },
    );

    return data;
  }

  async fetchDivisionNoPlayDates(divisionId: string): Promise<DivisionNoPlayDate[]> {
    const { data } = await this.get<ApiEnvelope<DivisionNoPlayDate[]>>(
      SCHEDULE_ENDPOINTS.divisionNoPlayDates(divisionId),
    );

    return data;
  }

  // Only the division's own dates; the session's are merged in the response.
  async replaceDivisionNoPlayDates(
    divisionId: string,
    dates: DivisionNoPlayDateInput[],
  ): Promise<DivisionNoPlayDate[]> {
    const { data } = await this.put<ApiEnvelope<DivisionNoPlayDate[]>>(
      SCHEDULE_ENDPOINTS.divisionNoPlayDates(divisionId),
      { dates },
    );

    return data;
  }
}

export const SchedulesAPI = new BaseSchedulesAPI();
