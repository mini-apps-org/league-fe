import { i18next } from '@/shared/configs/i18n';
import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, isConflictError, messageFor } from '@/shared/utils/errors';

export type TeamOperation =
  | 'create'
  | 'update'
  | 'deletePermanently'
  | 'addPlayer'
  | 'transfer'
  | 'removePlayer'
  | 'confirmRoster';

// league-be serves every team and roster rule as the generic 409001, so the operation that
// failed is what says which rule it was: a duplicate code on create, the captain on remove.
export const getTeamErrorMessage = (err: unknown, operation: TeamOperation): string => {
  if (isConflictError(err)) {
    return i18next.t(`teams.conflict.${operation}`);
  }

  return messageFor(err);
};

// A confirm that breaks a division rule is a 400001 whose rules are listed only in the
// untranslated message, so the copy names the rules league-be checks instead.
export const getConfirmRosterErrorMessage = (err: unknown): string => {
  if (isApiError(err) && err.code === ERROR_CODE.VALIDATION_FAILED) {
    return i18next.t('teams.confirmRoster.rulesBroken');
  }

  return getTeamErrorMessage(err, 'confirmRoster');
};
