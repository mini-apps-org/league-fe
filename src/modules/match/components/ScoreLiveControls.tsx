import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Timer } from '@/components/icons';
import { Button } from '@/components/ui/button';

import type { MatchSide } from '../services/match.type';
import { getOtherSide } from '../utils/coin';
import type { MatchSetup, MatchState, PerSide, ScoreEvent } from '../utils/compute-match';
import { GameOverDrawer } from './GameOverDrawer';
import { ScoreUndoButton } from './ScoreUndoButton';

interface RackStatusProps {
  state: MatchState;
  names: PerSide<string>;
}

const TICK_MS = 1000;
const SECONDS_PER_MINUTE = 60;

// Counts up from 0 while the shooter is at the table. Remount it (a new key) to start again.
const InningTimer = () => {
  const { t } = useTranslation();
  const [startedAtMs] = useState(() => Date.now());
  const [nowMs, setNowMs] = useState(startedAtMs);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, TICK_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const elapsedSeconds = Math.floor((nowMs - startedAtMs) / TICK_MS);
  const minutes = Math.floor(elapsedSeconds / SECONDS_PER_MINUTE);
  const seconds = elapsedSeconds % SECONDS_PER_MINUTE;

  return (
    <span
      role="timer"
      aria-label={t('liveScoring.inningTimer.label')}
      className="inline-flex shrink-0 items-center gap-1 text-muted-foreground"
    >
      <Timer aria-hidden="true" className="size-3.5" />
      {minutes === 0
        ? t('liveScoring.inningTimer.seconds', { count: seconds })
        : t('liveScoring.inningTimer.minutes', {
            minutes,
            seconds: String(seconds).padStart(2, '0'),
          })}
    </span>
  );
};

// Innings this rack and how long the shooter has been at the table, then which rack it is and
// who broke.
const RackStatus = ({ state, names }: RackStatusProps) => {
  const { t } = useTranslation();
  // Changes on every visit to the table: a new rack, a new inning, or the other player up.
  const visitKey = `${state.racks.length}:${state.rackInnings}:${state.shooter}`;

  return (
    <div className="tabular flex flex-col gap-0.5 text-body-sm">
      <p className="flex items-center justify-between gap-2">
        <span className="font-semibold">
          {t('liveScoring.rackInnings', { count: state.rackInnings })}
        </span>
        <InningTimer key={visitKey} />
      </p>
      <p className="text-xs text-muted-foreground">
        {t('liveScoring.rackLine', { n: state.racks.length + 1, breaker: names[state.breaker] })}
      </p>
    </div>
  );
};

interface TurnOverButtonProps {
  shooter: MatchSide;
  names: PerSide<string>;
  isSaving: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// The main tap: the shooter's turn ends and the other player comes to the table.
const TurnOverButton = ({ shooter, names, isSaving, onEvent }: TurnOverButtonProps) => {
  const { t } = useTranslation();

  return (
    <Button
      type="button"
      size="lg"
      className="h-auto min-h-16 w-full flex-col gap-0.5 py-2"
      disabled={isSaving}
      onClick={async () => {
        await onEvent({ type: 'TURN_OVER' });
      }}
    >
      <span className="text-body-lg font-semibold">
        {t('liveScoring.turnOver', { name: names[shooter] })}
      </span>
      <span className="text-xs font-normal">
        {t('liveScoring.nextUp', { name: names[getOtherSide(shooter)] })}
      </span>
    </Button>
  );
};

interface CountButtonProps {
  label: string;
  event: ScoreEvent;
  isDisabled: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// A secondary tap whose label carries the shooter's count: defensive shots, time-outs left.
const CountButton = ({ label, event, isDisabled, onEvent }: CountButtonProps) => {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={isDisabled}
      onClick={async () => {
        await onEvent(event);
      }}
    >
      {label}
    </Button>
  );
};

interface GameOverButtonProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  isSaving: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// Ends the rack: opens the sheet that records how, and saves it as RACK_WON.
const GameOverButton = ({ state, setup, names, isSaving, onEvent }: GameOverButtonProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        size="lg"
        className="mt-3 w-full"
        disabled={isSaving}
        onClick={() => {
          setIsOpen(true);
        }}
      >
        {t('liveScoring.gameOver')}
      </Button>

      {isOpen && (
        <GameOverDrawer
          state={state}
          setup={setup}
          names={names}
          onSave={async (outcome) => {
            setIsOpen(false);
            await onEvent({ type: 'RACK_WON', outcome });
          }}
          onClose={() => {
            setIsOpen(false);
          }}
        />
      )}
    </>
  );
};

interface ScoreLiveControlsProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  isSaving: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// A rack in play: one tap per thing that happens at the table, then Game over and Undo.
export const ScoreLiveControls = ({
  state,
  setup,
  names,
  isSaving,
  onEvent,
}: ScoreLiveControlsProps) => {
  const { t } = useTranslation();
  const shooter = state.shooter;
  const timeoutsLeft = state.timeoutsLeft[shooter];

  return (
    <div className="flex flex-col gap-3">
      <RackStatus state={state} names={names} />
      <TurnOverButton shooter={shooter} names={names} isSaving={isSaving} onEvent={onEvent} />
      <CountButton
        label={t('liveScoring.defShotsThisRack', { count: state.rackDefensiveShots[shooter] })}
        event={{ type: 'DEFENSIVE_SHOT' }}
        isDisabled={isSaving}
        onEvent={onEvent}
      />
      <CountButton
        label={t('liveScoring.timeoutsLeft', { count: timeoutsLeft })}
        event={{ type: 'TIMEOUT' }}
        isDisabled={isSaving || timeoutsLeft === 0}
        onEvent={onEvent}
      />
      <GameOverButton
        state={state}
        setup={setup}
        names={names}
        isSaving={isSaving}
        onEvent={onEvent}
      />
      <ScoreUndoButton state={state} names={names} isSaving={isSaving} onEvent={onEvent} />
    </div>
  );
};
