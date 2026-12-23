import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, messageFor } from '@/shared/utils/errors';

import { useSubmitPlayerMatchResult } from '../services/match.hook';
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
import { getRacksFromSubmission, getSubmittedRacks } from '../utils/submission';
import { getTeamIdBySide, isSubmittedBySide } from '../utils/team-match';
import { useScoreDraft } from './useScoreDraft';
import type { ScorekeeperControl } from './useScorekeeperControl';
import { useScorekeeperControl } from './useScorekeeperControl';

interface LiveScorekeeperOptions {
  teamMatch: TeamMatch;
  playerMatch: PlayerMatch;
  setup: MatchSetup;
  viewerSide: MatchSide;
  onSubmitted: () => void | Promise<void>;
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
      // A tap is being written or the result is being sent: the controls wait.
      isBusy: boolean;
      isSubmitting: boolean;
      appendEvent: (event: ScoreEvent) => Promise<void>;
      confirmResult: () => Promise<void>;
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
  };
};

// The scorekeeper's logic: the team's draft on this phone, replayed by computeMatch, a tap
// written before the screen shows it, and Confirm sending the totals then clearing the draft.
// The first tap on a match nobody scores claims it; Confirm sends the scorekeeper's version.
export const useLiveScorekeeper = ({
  teamMatch,
  playerMatch,
  setup,
  viewerSide,
  onSubmitted,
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
  const submitResult = useSubmitPlayerMatchResult();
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
  const state = computeMatch([...prefillEvents, ...draft.events], setup);

  const appendEvent = async (event: ScoreEvent) => {
    setIsSaving(true);
    try {
      if (control.role === 'UNCLAIMED' && (await control.claim()) === null) {
        return;
      }
      // The first tap on a correction keeps the sent result under it.
      for (const prefillEvent of prefillEvents) {
        await draft.appendEvent(prefillEvent);
      }
      await draft.appendEvent(event);
    } catch {
      toast.error(t('liveScoring.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const confirmResult = async () => {
    const scorekeeperVersion = await control.claim();
    if (scorekeeperVersion === null) {
      return;
    }
    try {
      await submitResult.mutateAsync({
        teamMatchId: teamMatch.id,
        matchOrder: playerMatch.match_order,
        input: {
          home_games: state.games.HOME,
          away_games: state.games.AWAY,
          total_innings: state.matchInnings,
          home_innings: state.playerInnings.HOME,
          away_innings: state.playerInnings.AWAY,
          home_def_shots: state.defensiveShots.HOME,
          away_def_shots: state.defensiveShots.AWAY,
          scorekeeper_version: scorekeeperVersion,
          lag_winner_side: state.lagWinner,
          racks: getSubmittedRacks(state.racks),
        },
      });
      await draft.clearDraft();
      toast.success(t('liveScoring.sent', { n: playerMatch.match_order }));
      await onSubmitted();
    } catch (err) {
      toast.error(messageFor(err));
      // A teammate took over: the poll turns this phone view-only, and its draft stays.
      if (isApiError(err) && err.code === ERROR_CODE.SCOREKEEPER_VERSION_STALE) {
        await control.refresh();
      }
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
    isBusy: isSaving || submitResult.isPending || resetPlayerMatch.isPending || control.isBusy,
    isSubmitting: submitResult.isPending,
    appendEvent,
    confirmResult,
    resetMatch,
  };
};
