import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

export const SESSION_ENDPOINTS = {
  SESSIONS: `${BASE_ENDPOINT_PREFIX_V1}/sessions`,
  VENUES: `${BASE_ENDPOINT_PREFIX_V1}/venues`,
} as const;
