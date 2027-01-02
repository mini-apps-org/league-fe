import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import type { ApiRequestError } from '@/shared/utils/errors';

import type { ScheduleMatchKey } from '../services/schedule.api';
import { type MatchChecksRequest, useMatchChecks } from '../services/schedule.hook';
import type { MatchChecks, UpdateMatchInput } from '../services/schedule.type';

const CHECK_DELAY_MS = 300;

export interface MatchChangeChecks {
  checks: MatchChecks | undefined;
  error: ApiRequestError | null;
  isChecking: boolean;
}

// Asks league-be about a change once typing stops; a null input asks nothing.
export const useMatchChangeChecks = (
  key: ScheduleMatchKey,
  input: UpdateMatchInput | null,
): MatchChangeChecks => {
  // As text, because the input is a new object on every render.
  const inputText = input ? JSON.stringify(input) : '';
  const settledText = useDebouncedValue(inputText, CHECK_DELAY_MS);
  const isSettled = settledText === inputText;
  const request: MatchChecksRequest | null = isSettled && input ? { key, input } : null;
  const checksQuery = useMatchChecks(request);

  return {
    checks: checksQuery.data,
    error: checksQuery.error,
    isChecking: !isSettled || checksQuery.isFetching,
  };
};
