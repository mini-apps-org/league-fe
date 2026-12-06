import { BaseAPI } from '@/shared/services/base.api';
import type { ApiEnvelope } from '@/shared/types/api';

import { DIVISION_ENDPOINTS } from './division.endpoint';
import type { DivisionOption } from './division.type';

class BaseDivisionsAPI extends BaseAPI {
  // Every division in every session, for the division pickers.
  async fetchDivisionOptions(): Promise<DivisionOption[]> {
    const { data } = await this.get<ApiEnvelope<DivisionOption[]>>(DIVISION_ENDPOINTS.DIVISIONS);

    return data;
  }
}

export const DivisionsAPI = new BaseDivisionsAPI();
