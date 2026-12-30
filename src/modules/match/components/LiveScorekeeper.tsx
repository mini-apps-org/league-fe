import { Skeleton } from '@/components/ui/skeleton';
import { ErrorBanner } from '@/shared/components/ErrorBanner';

import { useLiveScorekeeper } from '../hooks/useLiveScorekeeper';
import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import { useLocalMatchResults } from '../services/scorecard.hook';
import type { MatchSetup } from '../utils/compute-match';
import { getPlayDayBoard } from '../utils/play-day-board';
import { getMatchNames, isSubmittedBySide } from '../utils/team-match';
import { ScoreBetweenRacks } from './ScoreBetweenRacks';
import { ScoreLiveControls } from './ScoreLiveControls';
import type { ScoreNextStep } from './ScoreMatchDone';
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
  nextStep: ScoreNextStep;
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
  nextStep,
  onReset,
}: LiveScorekeeperProps) => {
  const scorekeeper = useLiveScorekeeper({
    teamMatch,
    playerMatch,
    setup,
    viewerSide,
    onReset,
  });
  const localResults = useLocalMatchResults(teamMatch);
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

  const { state, control, isBusy, appendEvent, resetMatch } = scorekeeper;
  const panelProps = { state, setup, names: names.players, isBusy, onEvent: appendEvent };
  // The drafts are read when the page opens; this match counts from its live state instead, so
  // finishing it or editing a rack moves the team points at once.
  const otherResults = localResults.filter((result) => result.order !== playerMatch.match_order);
  const thisResult = state.phase === 'DONE' ? [{ order: playerMatch.match_order, state }] : [];
  const { teamPoints } = getPlayDayBoard(teamMatch, [...otherResults, ...thisResult]);
  // league-be refuses a reset once either team has sent the result (409014).
  const canReset =
    !isSubmittedBySide(playerMatch, 'HOME') && !isSubmittedBySide(playerMatch, 'AWAY');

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
        <ScorePlayerCards state={state} setup={setup} teamInfos={names} teamPoints={teamPoints} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ScorePlayerCards state={state} setup={setup} teamInfos={names} teamPoints={teamPoints} />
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
      {state.phase === 'DONE' && <ScoreMatchDone {...panelProps} nextStep={nextStep} />}

      {canReset && (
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
