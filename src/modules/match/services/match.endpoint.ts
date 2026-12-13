import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

export const MATCH_ENDPOINTS = {
  TEAM_MATCHES: `${BASE_ENDPOINT_PREFIX_V1}/team-matches`,
  INDIVIDUAL_MATCHES: `${BASE_ENDPOINT_PREFIX_V1}/individual-matches`,
} as const;
