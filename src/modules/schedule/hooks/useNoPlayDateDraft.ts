import { useState } from 'react';

import type { SessionNoPlayDate } from '../services/schedule.type';
import {
  getNoPlayDateError,
  type NoPlayDateError,
  type NoPlayDateRules,
} from '../utils/no-play-dates';

const EMPTY_DRAFT: SessionNoPlayDate = { play_date: '', reason: '' };

export interface NoPlayDateDraft {
  draft: SessionNoPlayDate;
  error: NoPlayDateError | null;
  setDraft: (draft: SessionNoPlayDate) => void;
  // The valid date, clearing the inputs; null after showing what is wrong.
  takeDate: () => SessionNoPlayDate | null;
  // Saving also takes a date that was typed but not added, so it can't be lost unnoticed.
  isEmpty: boolean;
}

export const useNoPlayDateDraft = (rules: NoPlayDateRules): NoPlayDateDraft => {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [error, setError] = useState<NoPlayDateError | null>(null);

  return {
    draft,
    error,
    setDraft: (next) => {
      setDraft(next);
      setError(null);
    },
    takeDate: () => {
      const problem = getNoPlayDateError(draft, rules);
      setError(problem);

      if (problem !== null) {
        return null;
      }

      setDraft(EMPTY_DRAFT);

      return { play_date: draft.play_date, reason: draft.reason.trim() };
    },
    isEmpty: draft.play_date === '' && draft.reason.trim() === '',
  };
};
