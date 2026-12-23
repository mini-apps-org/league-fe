import { i18next } from '@/shared/configs/i18n';
import type { ErrorCode, LoginErrorReason } from '@/shared/types/errors';
import { ERROR_CODE, LOGIN_ERROR } from '@/shared/types/errors';

export class ApiRequestError extends Error {
  // The error body's `details`, untrusted and unparsed, when league-be sends one: a division's
  // same-night clash can name its players there.
  details: unknown = undefined;

  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export const isApiError = (err: unknown): err is ApiRequestError => {
  return err instanceof ApiRequestError;
};

// An unmodelled code degrades to INTERNAL rather than rendering a missing i18n key, so
// adding a code to league-be without copy here is silent. Add both together.
const KNOWN_CODES: ReadonlySet<number> = new Set(Object.values(ERROR_CODE));

interface ErrorBody {
  code: ErrorCode | null;
  message: string | null;
  details: unknown;
}

function readErrorBody(body: unknown): ErrorBody {
  const { error } = (body ?? {}) as { error?: unknown };
  const { code, message, details } = (error ?? {}) as {
    code?: unknown;
    message?: unknown;
    details?: unknown;
  };

  return {
    code: typeof code === 'number' && KNOWN_CODES.has(code) ? (code as ErrorCode) : null,
    message: typeof message === 'string' ? message : null,
    details,
  };
}

export function toApiError(err: unknown): ApiRequestError {
  if (isApiError(err)) {
    return err;
  }

  const maybeAxios = err as {
    response?: { status?: number; data?: unknown };
    request?: unknown;
    message?: string;
  };

  // `message` is for debugging only. Render messageFor(err); it goes through the locale.
  if (maybeAxios?.response) {
    const body = readErrorBody(maybeAxios.response.data);
    const code = body.code ?? ERROR_CODE.INTERNAL;

    const apiErr = new ApiRequestError(
      maybeAxios.response.status ?? 500,
      code,
      body.message ?? String(code),
    );
    apiErr.details = body.details;

    return apiErr;
  }

  // Left but got no response: offline, DNS, CORS, timeout.
  if (maybeAxios?.request) {
    return new ApiRequestError(0, ERROR_CODE.INTERNAL, 'Could not reach the server.');
  }

  return new ApiRequestError(0, ERROR_CODE.INTERNAL, maybeAxios?.message ?? 'Unknown error');
}

// league-be codes carry their HTTP status in the first three digits: 404001 is a 404.
const CODES_PER_STATUS = 1000;

// A bulk league-be request answers 200 and lists each item it could not process with its
// own code, so the caller has to raise the error itself.
export const toBulkItemApiError = (failure: { code: number; message: string }): ApiRequestError => {
  const code = KNOWN_CODES.has(failure.code) ? (failure.code as ErrorCode) : ERROR_CODE.INTERNAL;

  return new ApiRequestError(Math.trunc(code / CODES_PER_STATUS), code, failure.message);
};

export const isConflictError = (err: unknown): boolean => {
  return isApiError(err) && err.code === ERROR_CODE.CONFLICT;
};

// Any 409: league-be gives most conflicts their own code, and a screen that only needs to
// refetch what changed does not care which.
export const isAnyConflictError = (err: unknown): boolean => {
  return isApiError(err) && Math.trunc(err.code / CODES_PER_STATUS) === 409;
};

export const isNotFoundError = (err: unknown): boolean => {
  return isApiError(err) && err.code === ERROR_CODE.NOT_FOUND;
};

export const messageFor = (err: unknown): string => {
  const code = isApiError(err) ? err.code : ERROR_CODE.INTERNAL;

  return i18next.t(`apiError.${code}`);
};

// For a code that arrives as data rather than as a failed request, such as one entry of a
// bulk delete's `failed[]`.
export const messageForCode = (code: number): string => {
  const knownCode = KNOWN_CODES.has(code) ? (code as ErrorCode) : ERROR_CODE.INTERNAL;

  return i18next.t(`apiError.${knownCode}`);
};

const KNOWN_LOGIN_REASONS: ReadonlySet<string> = new Set(Object.values(LOGIN_ERROR));

// `?error=` is untrusted. Anything unrecognised yields null and renders no banner, rather
// than an "unknown error" the user cannot act on.
export const parseLoginErrorReason = (value: string | null): LoginErrorReason | null => {
  if (value === null) {
    return null;
  }

  return KNOWN_LOGIN_REASONS.has(value) ? (value as LoginErrorReason) : null;
};

export const loginErrorMessage = (reason: LoginErrorReason): string => {
  return i18next.t(`loginError.${reason}`);
};
