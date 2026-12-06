import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

export const PLAYER_ENDPOINTS = {
  PLAYERS: `${BASE_ENDPOINT_PREFIX_V1}/players`,
} as const;
