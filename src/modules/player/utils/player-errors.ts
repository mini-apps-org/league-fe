import { i18next } from '@/shared/configs/i18n';
import { isConflictError, messageFor } from '@/shared/utils/errors';

export type PlayerOperation = 'create' | 'update' | 'addToTeam';

// league-be answers each player rule with the generic 409001, so the operation says which:
// a taken member ID on create or edit, a roster rule on add to team.
export const getPlayerErrorMessage = (err: unknown, operation: PlayerOperation): string => {
  if (isConflictError(err)) {
    return i18next.t(`players.conflict.${operation}`);
  }

  return messageFor(err);
};
