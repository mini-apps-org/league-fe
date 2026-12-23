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

export interface LivePlayerMatch {
  id: string;
}

// A stored key of this team match (a draft or its take-over request) whose player match is gone:
// reset, or any key from before drafts were keyed on the player match.
const isOrphanDraftKey = (
  key: string,
  teamMatchId: string,
  liveMatches: LivePlayerMatch[],
): boolean => {
  const v2Prefix = `scorekeeper:v2:${teamMatchId}:`;
  const v1Prefix = `scorekeeper:v1:${teamMatchId}:`;

  if (key.startsWith(v2Prefix)) {
    // {teamId}:{order}:{playerMatchId}[:takeover]
    const playerMatchId = key.slice(v2Prefix.length).split(':')[2];
    return !liveMatches.some((playerMatch) => playerMatch.id === playerMatchId);
  }
  return key.startsWith(v1Prefix);
};

// Deletes this team match's drafts left behind by a reset, on any team, so they don't pile up
// on the phone, and its v1 drafts, which no code reads. A draft of a player match still in the
// team match is kept.
export const pruneDrafts = async (
  teamMatchId: string,
  liveMatches: LivePlayerMatch[],
): Promise<void> => {
  const keys = await draftStorage.keys();
  const orphanKeys = keys.filter((key) => isOrphanDraftKey(key, teamMatchId, liveMatches));

  await Promise.all(orphanKeys.map((key) => draftStorage.remove(key)));
};

// Asks the browser not to evict the drafts under storage pressure. It may say no; the drafts
// are still kept, only less firmly.
export const persistDraftStorage = async (): Promise<void> => {
  if (typeof navigator.storage?.persist === 'function') {
    await navigator.storage.persist();
  }
};
