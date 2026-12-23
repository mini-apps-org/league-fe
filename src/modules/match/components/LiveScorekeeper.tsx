import { useTranslation } from 'react-i18next';

import { Info } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorBanner } from '@/shared/components/ErrorBanner';

import { useLiveScorekeeper } from '../hooks/useLiveScorekeeper';
import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import type { MatchSetup } from '../utils/compute-match';
import { getMatchNames, isSubmittedBySide } from '../utils/team-match';
import { ScoreBetweenRacks } from './ScoreBetweenRacks';
import { ScoreLiveControls } from './ScoreLiveControls';
import { ScoreMatchDone } from './ScoreMatchDone';
import { ScorePlayerCards } from './ScorePlayerCards';
import { ScorePrelag } from './ScorePrelag';
import { ScoreResetButton } from './ScoreResetButton';
import { ScoreViewOnly } from './ScoreViewOnly';
import { TakeoverReleaseDialog } from './TakeoverReleaseDialog';

interface LiveScorekeeperProps {
  teamMatch: TeamMatch;
  playerMatch: PlayerMatch;
  setup: MatchSetup;
  viewerSide: MatchSide;
  onSubmitted: () => void | Promise<void>;
  onReset: () => void | Promise<void>;
}

// One team scores one player match rack by rack on this phone: the two players, then the
// panel for the match's phase. The logic is useLiveScorekeeper's; each panel owns its sheet.
// While a teammate scores, this phone is view-only and can ask to take over.
export const LiveScorekeeper = ({
  teamMatch,
  playerMatch,
  setup,
  viewerSide,
  onSubmitted,
  onReset,
}: LiveScorekeeperProps) => {
  const { t } = useTranslation();
  const scorekeeper = useLiveScorekeeper({
    teamMatch,
    playerMatch,
    setup,
    viewerSide,
    onSubmitted,
    onReset,
  });
  const names = getMatchNames(teamMatch, playerMatch);

  if (scorekeeper.status === 'ERROR') {
    return <ErrorBanner error={scorekeeper.error} />;
  }

  // TODO vincent: We need write the HOC component for the Skeleton
  if (scorekeeper.status === 'LOADING') {
    return (
      <div className="flex flex-col gap-3" aria-busy>
        <Skeleton className="h-34 w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  const { state, control, isBusy, isSubmitting, appendEvent, confirmResult, resetMatch } =
    scorekeeper;
  const panelProps = { state, setup, names: names.players, isBusy, onEvent: appendEvent };

  if (control.role === 'VIEWER') {
    return (
      <div className="flex flex-col gap-4">
        <ScoreViewOnly
          holderName={control.holderName}
          isRequesting={control.isRequestingTakeover}
          isBusy={control.isBusy}
          onRequest={control.requestTakeover}
          onCancelRequest={control.cancelTakeover}
        />
        <ScorePlayerCards state={state} setup={setup} teamInfos={names} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ScorePlayerCards state={state} setup={setup} teamInfos={names} />

      {isSubmittedBySide(playerMatch, viewerSide) && (
        <Alert>
          <Info aria-hidden />
          <AlertDescription>{t('liveScoring.resubmitNote')}</AlertDescription>
        </Alert>
      )}

      {state.phase === 'PRELAG' && (
        <ScorePrelag
          names={names.players}
          teamNames={names.teams}
          skillLevels={setup.skillLevels}
          isBusy={isBusy}
          onEvent={appendEvent}
        />
      )}
      {state.phase === 'LIVE' && (
        <ScoreLiveControls
          state={state}
          setup={setup}
          names={names.players}
          isSaving={isBusy}
          onEvent={appendEvent}
        />
      )}
      {state.phase === 'BETWEEN_RACKS' && <ScoreBetweenRacks {...panelProps} />}
      {state.phase === 'DONE' && (
        <ScoreMatchDone {...panelProps} isSubmitting={isSubmitting} onConfirm={confirmResult} />
      )}

      {!isSubmittedBySide(playerMatch, 'HOME') && !isSubmittedBySide(playerMatch, 'AWAY') && (
        <ScoreResetButton
          matchOrder={playerMatch.match_order}
          isBusy={isBusy}
          onReset={resetMatch}
        />
      )}

      {control.incomingTakeover && (
        <TakeoverReleaseDialog
          key={control.incomingTakeover.id}
          request={control.incomingTakeover}
          clockOffsetMs={control.clockOffsetMs}
          isBusy={isBusy}
          onRelease={async () => {
            await control.release();
          }}
          onDecline={async () => {
            await control.decline();
          }}
        />
      )}
    </div>
  );
};
