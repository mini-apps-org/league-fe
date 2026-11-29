import { HttpResponse } from 'msw';

import { API_BASE } from '@/api/endpoints';
import type { ErrorCode } from '@/types/errors';

export interface EnvelopeInit {
  status?: number;
}

export const apiUrl = (path: string): string => {
  return new URL(path, API_BASE).toString();
};

export const envelope = <T>(
  data: T,
  init: EnvelopeInit = {},
): HttpResponse<Record<string, unknown>> => {
  return HttpResponse.json({ data }, { status: init.status ?? 200 });
};

export const noContent = (): HttpResponse<null> => {
  return new HttpResponse(null, { status: 204 });
};

export const apiError = (
  status: number,
  code: ErrorCode,
): HttpResponse<Record<string, unknown>> => {
  return HttpResponse.json({ error: { code, message: `test error ${code}` } }, { status });
};
