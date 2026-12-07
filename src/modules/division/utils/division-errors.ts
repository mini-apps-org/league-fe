import { z } from 'zod';

import { isApiError, isConflictError } from '@/shared/utils/errors';

import type { DivisionClashPlayer } from '../services/division.type';

// `details` is untrusted, so the clash is only believed when it has the contract's shape.
const clashDetailsSchema = z.object({
  players: z
    .array(
      z.object({
        id: z.string(),
        full_name: z.string(),
        other_division_id: z.string(),
        other_division_name: z.string(),
      }),
    )
    .min(1),
});

// The players a same-night 409 names, or an empty list when the error is anything else.
// league-be serves every conflict as 409001, so the players are what tell a clash apart.
export const getClashPlayers = (err: unknown): DivisionClashPlayer[] => {
  if (!isApiError(err) || !isConflictError(err)) {
    return [];
  }

  const parsed = clashDetailsSchema.safeParse(err.details);

  return parsed.success ? parsed.data.players : [];
};
