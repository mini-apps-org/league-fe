// 6-digit *numbers*: status + case within it, so 403002 is the second distinct 403. Mirrors
// league-be's handler/error.go, where codes are added but never reassigned. A code sent as a
// string degrades to INTERNAL, keeping the wire format unambiguous.
export const ERROR_CODE = {
  // 400 — malformed request. 400003–400004 are league codes league-be has not allocated yet;
  // keep them in step when it does.
  VALIDATION_FAILED: 400001,
  UNPAID_MEMBER: 400003,
  PUT_UP_REJECTED: 400004,

  // 401 — unidentified. All terminal: there is no refresh endpoint.
  NO_SESSION: 401001,
  SESSION_INVALID: 401002,
  NO_USER_IN_CONTEXT: 401003,

  // 403 — identified but refused. The CSRF pair means "reload the page".
  CSRF_COOKIE_MISSING: 403001,
  CSRF_TOKEN_MISMATCH: 403002,
  PERMISSION_DENIED: 403005,

  NOT_FOUND: 404001,
  CONFLICT: 409001,
  // The scorekeeper lock and take-over of a player match.
  SCOREKEEPER_HELD: 409002,
  SCOREKEEPER_NOT_HELD: 409003,
  SCOREKEEPER_VERSION_STALE: 409004,
  TAKEOVER_PENDING: 409005,
  TAKEOVER_NOT_PENDING: 409006,
  // Put-up, results and the night's loop.
  PUT_UP_LOCK_HELD: 409007,
  PUT_UP_LOCK_NOT_HELD: 409008,
  SKILL_LEVEL_CAP_EXCEEDED: 409010,
  PLAYER_ALREADY_PLAYED: 409011,
  SUBMISSION_LOCKED: 409012,
  FORFEIT_NOT_ALLOWED: 409013,
  PLAYER_MATCH_HAS_RESULT: 409014,
  REPLAY_NOT_AGREED: 409015,
  // Division schedules.
  SCHEDULE_VERSION_STALE: 409016,
  SCHEDULE_HAS_ISSUES: 409017,
  SCHEDULE_MATCH_LOCKED: 409018,
  SCHEDULE_PREVIEW_STALE: 409019,
  SCHEDULE_REASON_REQUIRED: 409020,
  SCHEDULE_TEAM_CLASH: 409021,
  SCHEDULE_REBUILD_REQUIRED: 409022,
  SCHEDULE_IS_PUBLISHED: 409023,
  TEAM_MATCH_TOO_EARLY: 409024,
  INTERNAL: 500001,
} as const;

export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE];

// Slugs, not codes: these are the ?error= values on the redirect back to /login. A failed
// navigation carries no JSON body, so it cannot use the code registry.
export const LOGIN_ERROR = {
  CANCELLED: 'cancelled', // user pressed Cancel at Google
  LOGIN_FAILED: 'login_failed', // bad state, bad id_token, expired transaction
  SERVER_ERROR: 'server_error', // our fault
} as const;

export type LoginErrorReason = (typeof LOGIN_ERROR)[keyof typeof LOGIN_ERROR];
