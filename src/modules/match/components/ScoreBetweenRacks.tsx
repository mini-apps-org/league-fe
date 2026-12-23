import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import type { MatchSetup, MatchState, PerSide, ScoreEvent } from '../utils/compute-match';
import { ScoreRacks } from './ScoreRacks';
import { ScoreUndoButton } from './ScoreUndoButton';

interface ScoreBetweenRacksProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  isBusy: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// A rack is won and the race is not reached: the racks so far, then the next rack, broken by
// the last rack's winner.
export const ScoreBetweenRacks = ({
  state,
  setup,
  names,
  isBusy,
  onEvent,
}: ScoreBetweenRacksProps) => {
  const { t } = useTranslation();

  return (
    <>
      <ScoreRacks state={state} setup={setup} names={names} isBusy={isBusy} onEvent={onEvent} />
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={isBusy}
        onClick={async () => {
          await onEvent({ type: 'RACK_STARTED' });
        }}
      >
        {t('liveScoring.racks.startRack', {
          n: state.racks.length + 1,
          name: names[state.breaker],
        })}
      </Button>
      <ScoreUndoButton state={state} names={names} isSaving={isBusy} onEvent={onEvent} />
    </>
  );
};
