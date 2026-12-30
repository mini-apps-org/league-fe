import { useEffect, useState } from 'react';

import type { ScoreEvent } from '../utils/compute-match';
import { deleteDraft, persistDraftStorage, readDraft, writeDraft } from '../utils/draft-store';

export interface ScoreDraft {
  // null while the draft is being read from the phone.
  events: ScoreEvent[] | null;
  error: unknown;
  // Several events go in one write: each call appends to the events of the render it came from.
  appendEvent: (...added: ScoreEvent[]) => Promise<void>;
  // Writes a draft handed over by the previous scorekeeper in place of this phone's.
  replaceDraft: (events: ScoreEvent[]) => Promise<void>;
  clearDraft: () => Promise<void>;
}

// The scorekeeper's event log, kept in IndexedDB on this phone. A tap is written before the
// screen shows it, so a reload or a lost connection never loses a tap that was shown.
export const useScoreDraft = (key: string): ScoreDraft => {
  const [draft, setDraft] = useState<{ key: string; events: ScoreEvent[] } | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let isCurrent = true;

    persistDraftStorage().catch(console.error);
    readDraft(key)
      .then((events) => {
        if (isCurrent) {
          setDraft({ key, events });
        }
      })
      .catch((err: unknown) => {
        if (isCurrent) {
          setError(err);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [key]);

  const events = draft?.key === key ? draft.events : null;

  const appendEvent = async (...added: ScoreEvent[]) => {
    if (!events) {
      return;
    }

    const next = [...events, ...added];
    await writeDraft(key, next);
    setDraft({ key, events: next });
  };

  const replaceDraft = async (next: ScoreEvent[]) => {
    await writeDraft(key, next);
    setDraft({ key, events: next });
  };

  const clearDraft = async () => {
    await deleteDraft(key);
    setDraft({ key, events: [] });
  };

  return { events, error, appendEvent, replaceDraft, clearDraft };
};
