import type { Scorekeeper } from '../services/match.type';
import type { ScoreEvent } from './compute-match';

// UNCLAIMED: nobody scores the match yet, so the first tap claims it. HOLDER: this phone
// scores. VIEWER: a teammate scores; this phone only watches and may ask to take over.
export type ScorekeeperRole = 'UNCLAIMED' | 'HOLDER' | 'VIEWER';

export const getScorekeeperRole = (
  scorekeeper: Scorekeeper | undefined,
  userId: string,
): ScorekeeperRole => {
  if (!scorekeeper?.scorekeeper_user_id) {
    return 'UNCLAIMED';
  }

  return scorekeeper.scorekeeper_user_id === userId ? 'HOLDER' : 'VIEWER';
};

// The shape of the draft a RELEASE carries to the new scorekeeper. Bump it when the shape
// changes, and keep reading the older one.
export const HANDOFF_SCHEMA_VERSION = 1;

export interface HandoffDraft {
  events: ScoreEvent[];
}

export const toHandoffDraft = (events: ScoreEvent[]): HandoffDraft => {
  return { events };
};

const isScoreEventLike = (value: unknown): value is ScoreEvent => {
  return (
    typeof value === 'object' && !!value && typeof (value as { type?: unknown }).type === 'string'
  );
};

// The events of a handed-over draft, or null when it is not one this phone can read.
export const readHandoffDraft = (
  draft: unknown,
  schemaVersion: number | null,
): ScoreEvent[] | null => {
  if (schemaVersion !== HANDOFF_SCHEMA_VERSION || typeof draft !== 'object' || !draft) {
    return null;
  }

  const { events } = draft as { events?: unknown };
  if (!Array.isArray(events) || !events.every(isScoreEventLike)) {
    return null;
  }

  return events;
};

// Whole seconds left before expiresAt, by league-be's clock (clockOffsetMs = server - phone).
export const getSecondsLeft = (expiresAt: string, clockOffsetMs: number, nowMs: number): number => {
  const leftMs = Date.parse(expiresAt) - (nowMs + clockOffsetMs);

  return Math.max(0, Math.ceil(leftMs / 1000));
};
