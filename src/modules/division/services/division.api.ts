import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope } from '@/shared/types/api';

import { DIVISION_ENDPOINTS } from './division.endpoint';
import type {
  CreateDivisionInput,
  Division,
  DivisionListParams,
  UpdateDivisionInput,
} from './division.type';

class BaseDivisionsAPI extends BaseAPI {
  // Ordered by name. Without session_id, every division of every session that isn't deleted.
  async fetchDivisions(params: DivisionListParams = {}): Promise<Division[]> {
    const { data } = await this.get<ApiEnvelope<Division[]>>(DIVISION_ENDPOINTS.DIVISIONS, params);

    return data;
  }

  async fetchDivision(divisionId: string): Promise<Division> {
    const { data } = await this.get<ApiEnvelope<Division>>(
      `${DIVISION_ENDPOINTS.DIVISIONS}/${divisionId}`,
    );

    return data;
  }

  // 409001 when the name is taken in the session.
  async createDivision(input: CreateDivisionInput): Promise<Division> {
    const { data } = await this.post<ApiEnvelope<Division>>(DIVISION_ENDPOINTS.DIVISIONS, input);

    return data;
  }

  // Partial. A 409 when the new night clashes with another division of its players;
  // 400001 when max_teams drops below team_count or the format changes after matches.
  async updateDivision(divisionId: string, input: UpdateDivisionInput): Promise<Division> {
    const { data } = await this.patch<ApiEnvelope<Division>>(
      `${DIVISION_ENDPOINTS.DIVISIONS}/${divisionId}`,
      input,
    );

    return data;
  }

  // 204. A 409 while the division still has teams.
  async deleteDivision(divisionId: string): Promise<void> {
    await this.delete<void>(`${DIVISION_ENDPOINTS.DIVISIONS}/${divisionId}`);
  }
}

export const DivisionsAPI = new BaseDivisionsAPI();
