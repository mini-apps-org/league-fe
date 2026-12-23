import { useTranslation } from 'react-i18next';

import { Undo2 } from '@/components/icons';
import { Button } from '@/components/ui/button';

import { getOtherSide } from '../utils/coin';
import type { MatchState, PerSide, ScoreEvent } from '../utils/compute-match';

interface ScoreUndoButtonProps {
  state: MatchState;
  names: PerSide<string>;
  isSaving: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// Takes back the last tap, which its label names; a reset, or the sent result a correction
// starts from, cannot be undone.
export const ScoreUndoButton = ({ state, names, isSaving, onEvent }: ScoreUndoButtonProps) => {
  const { t } = useTranslation();
  const lastEvent = state.lastEvent;

  const getLabel = (): string => {
    switch (lastEvent?.type) {
      case 'TURN_OVER':
        return t('liveScoring.undo.turnOver', { name: names[getOtherSide(state.shooter)] });
      case 'DEFENSIVE_SHOT':
        return t('liveScoring.undo.defensiveShot');
      case 'TIMEOUT':
        return t('liveScoring.undo.timeout');
      case 'LAG_WON':
        return t('liveScoring.undo.lag');
      case 'RACK_WON':
        return t('liveScoring.undo.rack', { n: state.racks.length });
      case 'RACK_STARTED':
        return t('liveScoring.undo.rackStart');
      case 'RACK_EDITED':
        return t('liveScoring.undo.rackEdit', { n: lastEvent.rackNo });
      default:
        return t('liveScoring.undo.none');
    }
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      className="w-full"
      disabled={isSaving || !lastEvent}
      onClick={async () => {
        await onEvent({ type: 'UNDO' });
      }}
    >
      <Undo2 aria-hidden />
      {getLabel()}
    </Button>
  );
};
