import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { messageFor } from '@/shared/utils/errors';

import type {
  MatchSide,
  PlayerMatch,
  SubmissionPlayerMatch,
  TeamMatch,
} from '../services/match.type';
import { useResetPlayerMatch, useSubmissionPlayerMatch } from '../services/play-day.hook';
import type { MatchSetup, MatchState, ScoreEvent } from '../utils/compute-match';
import { computeMatch } from '../utils/compute-match';
import { getDraftKey, pruneDrafts } from '../utils/draft-store';
import { getRacksFromSubmission } from '../utils/submission';
import { getTeamIdBySide, isSubmittedBySide } from '../utils/team-match';
import { useScoreDraft } from './useScoreDraft';
import type { ScorekeeperControl } from './useScorekeeperControl';
import { useScorekeeperControl } from './useScorekeeperControl';

interface LiveScorekeeperOptions {
  teamMatch: TeamMatch;
  playerMatch: PlayerMatch;
  setup: MatchSetup;
  viewerSide: MatchSide;
  onReset: () => void | Promise<void>;
}

export type LiveScorekeeper =
  | { status: 'LOADING' }
  | { status: 'ERROR'; error: unknown }
  | {
      status: 'READY';
      state: MatchState;
      // Who scores the match, and the take-over between teammates' phones.
      control: Extract<ScorekeeperControl, { status: 'READY' }>;
      // A tap is being written: the controls wait.
      isBusy: boolean;
      appendEvent: (event: ScoreEvent) => Promise<void>;
      // Takes the match back to put-up on league-be, then drops this phone's draft.
      resetMatch: () => Promise<void>;
    };

// A sent result as the event that loads it; null without one, or for one sent without its lag
// or racks (an older phone), which cannot be rebuilt rack by rack.
const getSentResultEvent = (submission: SubmissionPlayerMatch | undefined): ScoreEvent | null => {
  if (!submission?.lag_winner_side || submission.racks.length === 0) {
    return null;
  }

  return {
    type: 'SENT_RESULT_LOADED',
    lagWinner: submission.lag_winner_side,
    racks: getRacksFromSubmission(submission),
    timeoutsUsed: { HOME: submission.home_timeouts, AWAY: submission.away_timeouts },
  };
};

// The scorekeeper's logic: the team's draft on this phone, replayed by computeMatch, and a tap
// written before the screen shows it. Every rack, and the finished match, stay in IndexedDB;
// nothing goes to league-be until the team submits its scorecard from the night. The first tap
// on a match nobody scores claims it.
export const useLiveScorekeeper = ({
  teamMatch,
  playerMatch,
  setup,
  viewerSide,
  onReset,
}: LiveScorekeeperOptions): LiveScorekeeper => {
  const { t } = useTranslation();
  const draftKey = getDraftKey({
    teamMatchId: teamMatch.id,
    teamId: getTeamIdBySide(teamMatch, viewerSide),
    matchOrder: playerMatch.match_order,
    playerMatchId: playerMatch.id,
  });
  const draft = useScoreDraft(draftKey);
  // Changes only when a match is put up or reset, not on every poll.
  const livePlayerMatchIds = teamMatch.player_matches.map((match) => match.id).join(',');
  const pruneOrphanDrafts = useEffectEvent(() => {
    pruneDrafts(teamMatch.id, teamMatch.player_matches).catch(console.error);
  });
  const control = useScorekeeperControl({
    teamMatchId: teamMatch.id,
    matchOrder: playerMatch.match_order,
    draftKey,
    draft,
  });
  const resetPlayerMatch = useResetPlayerMatch();
  const [isSaving, setIsSaving] = useState(false);
  // A correction starts from what the team sent, while this phone has no draft of its own.
  const isCorrection = isSubmittedBySide(playerMatch, viewerSide);
  const sentQuery = useSubmissionPlayerMatch(teamMatch.id, playerMatch.match_order, {
    isEnabled: isCorrection,
  });

  // Drafts of matches reset since this phone last scored are dropped.
  useEffect(() => {
    pruneOrphanDrafts();
  }, [livePlayerMatchIds]);

  if (draft.error !== null) {
    return { status: 'ERROR', error: draft.error };
  }
  if (control.status === 'ERROR') {
    return { status: 'ERROR', error: control.error };
  }

  if (!draft.events || control.status === 'LOADING') {
    return { status: 'LOADING' };
  }
  if (isCorrection && draft.events.length === 0 && sentQuery.isPending) {
    return { status: 'LOADING' };
  }

  const sentResultEvent = getSentResultEvent(sentQuery.data);
  const prefillEvents = draft.events.length === 0 && sentResultEvent ? [sentResultEvent] : [];
  const scoredEvents = [...prefillEvents, ...draft.events];
  const state = computeMatch(scoredEvents, setup);

  const appendEvent = async (event: ScoreEvent) => {
    setIsSaving(true);
    try {
      if (control.role === 'UNCLAIMED' && (await control.claim()) === null) {
        return;
      }
      // The first tap on a correction keeps the sent result under it.
      await draft.appendEvent(...prefillEvents, event);
    } catch {
      toast.error(t('liveScoring.saveFailed'));
      return;
    } finally {
      setIsSaving(false);
    }
  };

  const resetMatch = async () => {
    try {
      await resetPlayerMatch.mutateAsync({
        teamMatchId: teamMatch.id,
        matchOrder: playerMatch.match_order,
      });
      await draft.clearDraft();
      toast.success(t('liveScoring.reset.done', { n: playerMatch.match_order }));
      await onReset();
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

  return {
    status: 'READY',
    state,
    control,
    isBusy: isSaving || resetPlayerMatch.isPending || control.isBusy,
    appendEvent,
    resetMatch,
  };
};
