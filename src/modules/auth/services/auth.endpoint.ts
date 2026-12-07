import { BASE_ENDPOINT_PREFIX_V1, ME_ENDPOINT } from '@/shared/services/api.constant';

export const AUTH_ENDPOINTS = {
  AUTH_GOOGLE_LOGIN: `${BASE_ENDPOINT_PREFIX_V1}/auth/google/login`,
  AUTH_LOGOUT: `${BASE_ENDPOINT_PREFIX_V1}/auth/logout`,
  ME: ME_ENDPOINT,
} as const;
