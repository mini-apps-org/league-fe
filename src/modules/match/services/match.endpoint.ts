import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

// Member preview and linking sit here because LeagueAPI is what calls them today.
export const MATCH_ENDPOINTS = {
  SEASONS: `${BASE_ENDPOINT_PREFIX_V1}/seasons`,
  TEAM_MATCHES: `${BASE_ENDPOINT_PREFIX_V1}/team-matches`,
  INDIVIDUAL_MATCHES: `${BASE_ENDPOINT_PREFIX_V1}/individual-matches`,
  MEMBERS_PREVIEW: `${BASE_ENDPOINT_PREFIX_V1}/members/preview`,
  ME_LINK: `${BASE_ENDPOINT_PREFIX_V1}/me/link`,
} as const;
