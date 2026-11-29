import { HttpResponse } from 'msw';

import { API_BASE } from '@/api/endpoints';
import type { ApiMetadata } from '@/types/api';
import { ERROR_CODE, type ErrorCode } from '@/types/errors';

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

// A list returned whole: league-be sends only count, with has_more false.
export const listEnvelope = <T>(items: T[]): HttpResponse<Record<string, unknown>> => {
  const metadata: ApiMetadata = { count: items.length, has_more: false };

  return HttpResponse.json({ data: items, metadata });
};

export interface PageRequest {
  limit: number;
  cursor?: string;
}

// A list paged by cursor, as league-be's NewPageMetadata builds it: total on the first page
// only, next_cursor on every page but the last. The mock's cursor is just the next offset.
export const pageEnvelope = <T>(
  items: T[],
  page: PageRequest,
): HttpResponse<Record<string, unknown>> => {
  const offset = page.cursor === undefined ? 0 : Number(page.cursor);
  const data = items.slice(offset, offset + page.limit);
  const nextOffset = offset + data.length;
  const metadata: ApiMetadata = {
    count: data.length,
    has_more: nextOffset < items.length,
    ...(page.cursor === undefined && { total: items.length }),
    ...(nextOffset < items.length && { next_cursor: String(nextOffset) }),
  };

  return HttpResponse.json({ data, metadata });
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

export const validationFailed = (): HttpResponse<Record<string, unknown>> => {
  return apiError(400, ERROR_CODE.VALIDATION_FAILED);
};

export const notFound = (): HttpResponse<Record<string, unknown>> => {
  return apiError(404, ERROR_CODE.NOT_FOUND);
};

// league-be's DecodeJSON answers a body that is not one JSON object with 400001, so the mock
// treats an unparsable body the same as an invalid one.
export const readJsonBody = async (request: Request): Promise<unknown> => {
  try {
    const body: unknown = await request.json();

    return body;
  } catch {
    return undefined;
  }
};
