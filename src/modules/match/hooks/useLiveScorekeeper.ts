import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { messageFor } from '@/shared/utils/errors';

import { useSubmitPlayerMatchResult } from '../services/match.hook';
import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import type { MatchSetup, MatchState, ScoreEvent } from '../utils/compute-match';
import { computeMatch } from '../utils/compute-match';
import { getDraftKey } from '../utils/draft-store';
import { getTeamIdBySide } from '../utils/team-match';
import { useScoreDraft } from './useScoreDraft';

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
      // A tap is being written or the result is being sent: the controls wait.
      isBusy: boolean;
      isSubmitting: boolean;
      appendEvent: (event: ScoreEvent) => Promise<void>;
      confirmResult: () => Promise<void>;
    };

// The scorekeeper's logic: the team's draft on this phone, replayed by computeMatch, a tap
// written before the screen shows it, and Confirm sending the totals then clearing the draft.
export const useLiveScorekeeper = ({
  teamMatch,
  playerMatch,
  setup,
  viewerSide,
  onSubmitted,
}: LiveScorekeeperOptions): LiveScorekeeper => {
  const { t } = useTranslation();
  const draft = useScoreDraft(
    getDraftKey(teamMatch.id, getTeamIdBySide(teamMatch, viewerSide), playerMatch.match_order),
  );
  const submitResult = useSubmitPlayerMatchResult();
  const [isSaving, setIsSaving] = useState(false);

  if (draft.error !== null) {
    return { status: 'ERROR', error: draft.error };
  }

  if (draft.events === null) {
    return { status: 'LOADING' };
  }

  const state = computeMatch(draft.events, setup);

  const appendEvent = async (event: ScoreEvent) => {
    setIsSaving(true);
    try {
      await draft.appendEvent(event);
    } catch {
      toast.error(t('liveScoring.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const confirmResult = async () => {
    try {
      const payload = {
        teamMatchId: teamMatch.id,
        matchOrder: playerMatch.match_order,
        input: {
          home_games: state.games.HOME,
          away_games: state.games.AWAY,
          innings: state.matchInnings,
          home_def_shots: state.defensiveShots.HOME,
          away_def_shots: state.defensiveShots.AWAY,
        },
      };
      console.log(payload, 'payload..');
      await submitResult.mutateAsync({
        teamMatchId: teamMatch.id,
        matchOrder: playerMatch.match_order,
        input: {
          home_games: state.games.HOME,
          away_games: state.games.AWAY,
          innings: state.matchInnings,
          home_def_shots: state.defensiveShots.HOME,
          away_def_shots: state.defensiveShots.AWAY,
        },
      });
      await draft.clearDraft();
      toast.success(t('liveScoring.sent', { n: playerMatch.match_order }));
      await onSubmitted();
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

  return {
    status: 'READY',
    state,
    isBusy: isSaving || submitResult.isPending,
    isSubmitting: submitResult.isPending,
    appendEvent,
    confirmResult,
  };
};
