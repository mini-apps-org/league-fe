import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

export const MATCH_ENDPOINTS = {
  TEAM_MATCHES: `${BASE_ENDPOINT_PREFIX_V1}/team-matches`,
  PLAYER_MATCHES: `${BASE_ENDPOINT_PREFIX_V1}/player-matches`,
} as const;
