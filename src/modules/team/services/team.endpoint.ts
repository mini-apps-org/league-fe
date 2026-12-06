import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

export const TEAM_ENDPOINTS = {
  TEAMS: `${BASE_ENDPOINT_PREFIX_V1}/teams`,
  TEAMS_PERMANENT: `${BASE_ENDPOINT_PREFIX_V1}/teams/permanent`,
  TEAMS_ROSTER: `${BASE_ENDPOINT_PREFIX_V1}/teams-roster`,
} as const;
