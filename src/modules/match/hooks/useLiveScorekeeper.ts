import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, messageFor } from '@/shared/utils/errors';

import { useSubmitPlayerMatchResult } from '../services/match.hook';
import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import type { MatchSetup, MatchState, ScoreEvent } from '../utils/compute-match';
import { computeMatch } from '../utils/compute-match';
import { getDraftKey } from '../utils/draft-store';
import { getTeamIdBySide } from '../utils/team-match';
import { useScoreDraft } from './useScoreDraft';
import type { ScorekeeperControl } from './useScorekeeperControl';
import { useScorekeeperControl } from './useScorekeeperControl';

interface LiveScorekeeperOptions {
  teamMatch: TeamMatch;
  playerMatch: PlayerMatch;
  setup: MatchSetup;
  viewerSide: MatchSide;
  onSubmitted: () => void | Promise<void>;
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
}: LiveScorekeeperOptions): LiveScorekeeper => {
  const { t } = useTranslation();
  const draftKey = getDraftKey(
    teamMatch.id,
    getTeamIdBySide(teamMatch, viewerSide),
    playerMatch.match_order,
  );
  const draft = useScoreDraft(draftKey);
  const control = useScorekeeperControl({
    teamMatchId: teamMatch.id,
    matchOrder: playerMatch.match_order,
    draftKey,
    draft,
  });
  const submitResult = useSubmitPlayerMatchResult();
  const [isSaving, setIsSaving] = useState(false);

  if (draft.error !== null) {
    return { status: 'ERROR', error: draft.error };
  }
  if (control.status === 'ERROR') {
    return { status: 'ERROR', error: control.error };
  }

  if (!draft.events || control.status === 'LOADING') {
    return { status: 'LOADING' };
  }

  const state = computeMatch(draft.events, setup);

  const appendEvent = async (event: ScoreEvent) => {
    setIsSaving(true);
    try {
      if (control.role === 'UNCLAIMED' && (await control.claim()) === null) {
        return;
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

  return {
    status: 'READY',
    state,
    control,
    isBusy: isSaving || submitResult.isPending || control.isBusy,
    isSubmitting: submitResult.isPending,
    appendEvent,
    confirmResult,
  };
};
