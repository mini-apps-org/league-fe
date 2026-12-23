import { IndexedDBStorage } from '@/shared/services/storage.indexed-db';
import { LocalStorage } from '@/shared/services/storage.local';
import type { KeyValueStorage } from '@/shared/services/storage.type';

import type { ScoreEvent } from './compute-match';

const DRAFT_DB_NAME = 'league-scorekeeper';
// The store the drafts were written to before the store name became a parameter.
const DRAFT_STORE_NAME = 'keyval';

// IndexedDB holds the drafts. A browser without it keeps them in localStorage instead.
const draftStorage: KeyValueStorage = IndexedDBStorage.isSupported()
  ? new IndexedDBStorage(DRAFT_DB_NAME, DRAFT_STORE_NAME)
  : new LocalStorage(DRAFT_DB_NAME);

export interface DraftOwner {
  teamMatchId: string;
  teamId: string;
  matchOrder: number;
  // A reset deletes the player match and a new put-up creates another: keying on its id keeps
  // a draft of the reset match from replaying onto the new one.
  playerMatchId: string;
}

// TODO vincent: Will refactor later...
// One draft per player match per team: each team scores the same match on its own phone.
export const getDraftKey = ({
  teamMatchId,
  teamId,
  matchOrder,
  playerMatchId,
}: DraftOwner): string => {
  return `scorekeeper:v2:${teamMatchId}:${teamId}:${matchOrder}:${playerMatchId}`;
};

export const readDraft = async (key: string): Promise<ScoreEvent[]> => {
  const events = await draftStorage.get<ScoreEvent[]>(key);

  return events ?? [];
};

export const writeDraft = async (key: string, events: ScoreEvent[]): Promise<void> => {
  await draftStorage.set(key, events);
};

export const deleteDraft = async (key: string): Promise<void> => {
  await draftStorage.remove(key);
};

// This phone's open take-over request for a draft, kept beside it so a reload in the middle
// of a handoff still fetches the draft the scorekeeper released.
export interface OwnTakeoverRequest {
  id: string;
  holderName: string;
}

const getTakeoverKey = (draftKey: string): string => {
  return `${draftKey}:takeover`;
};

export const readOwnTakeover = async (draftKey: string): Promise<OwnTakeoverRequest | null> => {
  const request = await draftStorage.get<OwnTakeoverRequest>(getTakeoverKey(draftKey));

  return request ?? null;
};

export const writeOwnTakeover = async (
  draftKey: string,
  request: OwnTakeoverRequest,
): Promise<void> => {
  await draftStorage.set(getTakeoverKey(draftKey), request);
};

export const deleteOwnTakeover = async (draftKey: string): Promise<void> => {
  await draftStorage.remove(getTakeoverKey(draftKey));
};

// Asks the browser not to evict the drafts under storage pressure. It may say no; the drafts
// are still kept, only less firmly.
export const persistDraftStorage = async (): Promise<void> => {
  if (typeof navigator.storage?.persist === 'function') {
    await navigator.storage.persist();
  }
};
