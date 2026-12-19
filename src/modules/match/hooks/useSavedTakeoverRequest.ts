import type { Dispatch, SetStateAction } from 'react';
import { useEffect } from 'react';

import type { OwnTakeoverRequest } from '../utils/draft-store';
import { deleteOwnTakeover, readOwnTakeover } from '../utils/draft-store';

interface SavedTakeoverRequestOptions {
  draftKey: string;
  // league-be no longer shows this user the request (403, 404), so it can never settle.
  isGone: boolean;
  setOwnTakeover: Dispatch<SetStateAction<OwnTakeoverRequest | null>>;
}

// Brings back a take-over request this phone saved before a reload, which may have been
// released since, and drops one that can no longer be read.
export const useSavedTakeoverRequest = ({
  draftKey,
  isGone,
  setOwnTakeover,
}: SavedTakeoverRequestOptions): void => {
  useEffect(() => {
    let isCurrent = true;

    readOwnTakeover(draftKey)
      .then((saved) => {
        if (isCurrent && saved) {
          setOwnTakeover((current) => current ?? saved);
        }
      })
      .catch(console.error);

    return () => {
      isCurrent = false;
    };
  }, [draftKey, setOwnTakeover]);

  useEffect(() => {
    if (!isGone) {
      return;
    }
    deleteOwnTakeover(draftKey)
      .catch(console.error)
      .finally(() => {
        setOwnTakeover(null);
      });
  }, [isGone, draftKey, setOwnTakeover]);
};
