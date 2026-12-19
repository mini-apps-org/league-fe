import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useMe } from '@/modules/auth';
import { isApiError, messageFor } from '@/shared/utils/errors';

import type {
  PendingTakeover,
  TakeoverRequest,
  UpdateTakeoverRequestInput,
} from '../services/match.type';
import {
  useClaimScorekeeper,
  useCreateTakeoverRequest,
  useInvalidateScorekeepers,
  useScorekeepers,
  useTakeoverRequest,
  useUpdateTakeoverRequest,
} from '../services/scorekeeper.hook';
import type { ScoreEvent } from '../utils/compute-match';
import type { OwnTakeoverRequest } from '../utils/draft-store';
import { deleteOwnTakeover, writeOwnTakeover } from '../utils/draft-store';
import type { ScorekeeperRole } from '../utils/scorekeeper';
import {
  getScorekeeperRole,
  HANDOFF_SCHEMA_VERSION,
  readHandoffDraft,
  toHandoffDraft,
} from '../utils/scorekeeper';
import { useSavedTakeoverRequest } from './useSavedTakeoverRequest';
import type { ScoreDraft } from './useScoreDraft';

interface ScorekeeperControlOptions {
  teamMatchId: string;
  matchOrder: number;
  draftKey: string;
  draft: ScoreDraft;
}

export type ScorekeeperControl =
  | { status: 'LOADING' }
  | { status: 'ERROR'; error: unknown }
  | {
      status: 'READY';
      role: ScorekeeperRole;
      holderName: string;
      version: number | null;
      // A teammate's request to this phone, while it scores.
      incomingTakeover: PendingTakeover | null;
      // This phone waits for an answer to its own request.
      isRequestingTakeover: boolean;
      // league-be's clock minus this phone's, for the countdowns.
      clockOffsetMs: number;
      isBusy: boolean;
      // The version to score with: the current one, or a new claim. null when the claim failed.
      claim: () => Promise<number | null>;
      requestTakeover: () => Promise<void>;
      cancelTakeover: () => Promise<void>;
      release: () => Promise<void>;
      decline: () => Promise<void>;
      refresh: () => Promise<void>;
    };

// Who scores this match for this phone's team, polled every 2 s, and the take-over between
// two teammates' phones: request, release with the draft, decline, cancel, and the
// auto-grant league-be runs when nobody answers in 20 s. Opening a match nobody scores
// claims it.
export const useScorekeeperControl = ({
  teamMatchId,
  matchOrder,
  draftKey,
  draft,
}: ScorekeeperControlOptions): ScorekeeperControl => {
  const { t } = useTranslation();
  const { data: me, isPending: isMePending } = useMe();
  const scorekeepersQuery = useScorekeepers(teamMatchId);
  const { data: scorekeeperList } = scorekeepersQuery;
  // This phone's own take-over request, with the name of who scored when it was made.
  const [ownTakeover, setOwnTakeover] = useState<OwnTakeoverRequest | null>(null);
  const [settledTakeoverIds, setSettledTakeoverIds] = useState<string[]>([]);
  const ownTakeoverQuery = useTakeoverRequest(teamMatchId, ownTakeover?.id ?? null);
  const claimMutation = useClaimScorekeeper();
  const { mutate: claimOnOpen } = claimMutation;
  const createTakeoverMutation = useCreateTakeoverRequest();
  const { mutateAsync: updateTakeoverRequest, isPending: isUpdatingTakeover } =
    useUpdateTakeoverRequest();
  const invalidateScorekeepers = useInvalidateScorekeepers();
  const hasTriedClaimRef = useRef(false);
  const settlingTakeoverIdRef = useRef<string | null>(null);

  const userId = me?.user.id ?? '';
  const matchScorekeeper = scorekeeperList?.scorekeepers.find((scorekeeper) => {
    return scorekeeper.match_order === matchOrder;
  });
  const role = getScorekeeperRole(matchScorekeeper, userId);
  const holderName = matchScorekeeper?.scorekeeper_name ?? '';
  const pendingTakeover = matchScorekeeper?.pending_takeover ?? null;

  // Reads the latest draft from the settle effect without re-running it on every draft change.
  const replaceDraft = useEffectEvent(async (events: ScoreEvent[]) => {
    await draft.replaceDraft(events);
  });

  // A request this phone made before a reload shows in the poll: keep waiting on it.
  if (
    pendingTakeover &&
    pendingTakeover.requested_by === userId &&
    ownTakeover?.id !== pendingTakeover.id &&
    !settledTakeoverIds.includes(pendingTakeover.id)
  ) {
    setOwnTakeover({ id: pendingTakeover.id, holderName });
  }

  // league-be no longer shows this user the request (403, 404), so it can never settle.
  const isOwnTakeoverGone =
    !!ownTakeover &&
    isApiError(ownTakeoverQuery.error) &&
    ownTakeoverQuery.error.status >= 400 &&
    ownTakeoverQuery.error.status < 500;
  useSavedTakeoverRequest({ draftKey, isGone: isOwnTakeoverGone, setOwnTakeover });

  const isUnclaimed = !!scorekeeperList && !!me && role === 'UNCLAIMED';
  useEffect(() => {
    if (!isUnclaimed || hasTriedClaimRef.current) {
      return;
    }
    hasTriedClaimRef.current = true;
    // A teammate claiming first is not an error here: the poll turns this phone view-only.
    claimOnOpen({ teamMatchId, matchOrder });
  }, [isUnclaimed, claimOnOpen, teamMatchId, matchOrder]);

  // Once the scorekeeper answers, or league-be auto-grants: save the handed-over draft first,
  // then tell league-be it arrived, so a lost response never loses it.
  const latestOwnTakeover = ownTakeoverQuery.data;
  useEffect(() => {
    if (!latestOwnTakeover || !ownTakeover || latestOwnTakeover.id !== ownTakeover.id) {
      return;
    }
    if (
      latestOwnTakeover.status === 'PENDING' ||
      settlingTakeoverIdRef.current === latestOwnTakeover.id
    ) {
      return;
    }
    settlingTakeoverIdRef.current = latestOwnTakeover.id;

    const receiveHandoffDraft = async (released: TakeoverRequest) => {
      if (released.handoff_delivered_at) {
        return;
      }
      const events = readHandoffDraft(released.handoff_draft, released.handoff_schema_version);
      // An unreadable draft stays on league-be rather than being cleared unread.
      if (!events) {
        toast.warning(t('liveScoring.takeover.badDraft'));
        return;
      }
      await replaceDraft(events);
      toast.success(t('liveScoring.takeover.handedOver'));
      await updateTakeoverRequest({
        teamMatchId,
        requestId: released.id,
        input: { decision: 'HANDOFF_RECEIVED' },
      });
    };

    const settleOwnTakeover = async () => {
      const name = ownTakeover.holderName;
      if (latestOwnTakeover.status === 'RELEASED') {
        await receiveHandoffDraft(latestOwnTakeover);
      } else if (latestOwnTakeover.status === 'AUTO_GRANTED') {
        toast.info(t('liveScoring.takeover.autoGranted', { name }));
      } else if (latestOwnTakeover.status === 'DECLINED') {
        toast.info(t('liveScoring.takeover.declined', { name }));
      }
      await invalidateScorekeepers(teamMatchId);
    };

    settleOwnTakeover()
      .catch((err: unknown) => {
        toast.error(messageFor(err));
      })
      .finally(() => {
        setSettledTakeoverIds((ids) => [...ids, latestOwnTakeover.id]);
        setOwnTakeover(null);
        deleteOwnTakeover(draftKey).catch(console.error);
      });
  }, [
    latestOwnTakeover,
    ownTakeover,
    draftKey,
    teamMatchId,
    t,
    updateTakeoverRequest,
    invalidateScorekeepers,
  ]);

  // A failed poll keeps the last answer on screen: venue Wi-Fi drops often.
  if (!scorekeeperList && scorekeepersQuery.isError) {
    return { status: 'ERROR', error: scorekeepersQuery.error };
  }
  if (!scorekeeperList || isMePending) {
    return { status: 'LOADING' };
  }

  const matchVariables = { teamMatchId, matchOrder };

  const claim = async (): Promise<number | null> => {
    if (role === 'HOLDER' && matchScorekeeper?.version != null) {
      return matchScorekeeper.version;
    }
    try {
      const claimed = await claimMutation.mutateAsync(matchVariables);
      return claimed.version;
    } catch (err) {
      toast.error(messageFor(err));
      return null;
    }
  };

  const requestTakeover = async () => {
    try {
      const created = await createTakeoverMutation.mutateAsync(matchVariables);
      const takeover = { id: created.id, holderName };
      setOwnTakeover(takeover);
      // The request is out either way; failing to save it only loses the restore after a reload.
      writeOwnTakeover(draftKey, takeover).catch(console.error);
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

  const cancelTakeover = async () => {
    if (!ownTakeover) {
      return;
    }
    try {
      await updateTakeoverRequest({
        teamMatchId,
        requestId: ownTakeover.id,
        input: { decision: 'CANCEL' },
      });
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

  const answerIncomingTakeover = async (input: UpdateTakeoverRequestInput) => {
    if (!pendingTakeover) {
      return;
    }
    try {
      await updateTakeoverRequest({ teamMatchId, requestId: pendingTakeover.id, input });
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

  return {
    status: 'READY',
    role,
    holderName,
    version: matchScorekeeper?.version ?? null,
    incomingTakeover: role === 'HOLDER' ? pendingTakeover : null,
    isRequestingTakeover: !!ownTakeover,
    clockOffsetMs: Date.parse(scorekeeperList.server_time) - scorekeepersQuery.dataUpdatedAt,
    isBusy: claimMutation.isPending || createTakeoverMutation.isPending || isUpdatingTakeover,
    claim,
    requestTakeover,
    cancelTakeover,
    release: async () => {
      await answerIncomingTakeover({
        decision: 'RELEASE',
        draft: toHandoffDraft(draft.events ?? []),
        schema_version: HANDOFF_SCHEMA_VERSION,
      });
    },
    decline: async () => {
      await answerIncomingTakeover({ decision: 'DECLINE' });
    },
    refresh: async () => {
      await invalidateScorekeepers(teamMatchId);
    },
  };
};
