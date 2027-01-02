import { BASE_ENDPOINT_PREFIX_V1 } from '@/shared/services/api.constant';

const SESSIONS = `${BASE_ENDPOINT_PREFIX_V1}/sessions`;
const DIVISIONS = `${BASE_ENDPOINT_PREFIX_V1}/divisions`;

export const SCHEDULE_ENDPOINTS = {
  sessionSchedules: (sessionId: string) => `${SESSIONS}/${sessionId}/schedules`,
  sessionNoPlayDates: (sessionId: string) => `${SESSIONS}/${sessionId}/no-play-dates`,
  divisionNoPlayDates: (divisionId: string) => `${DIVISIONS}/${divisionId}/no-play-dates`,
  divisionSchedule: (divisionId: string) => `${DIVISIONS}/${divisionId}/schedule`,
  publish: (divisionId: string) => `${DIVISIONS}/${divisionId}/schedule/publish`,
  matches: (divisionId: string) => `${DIVISIONS}/${divisionId}/schedule/matches`,
} as const;
