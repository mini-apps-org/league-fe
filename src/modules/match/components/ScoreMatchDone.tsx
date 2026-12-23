import { useTranslation } from 'react-i18next';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';

import type { MatchSetup, MatchState, PerSide, ScoreEvent } from '../utils/compute-match';
import { ScoreDone } from './ScoreDone';
import { ScoreRacks } from './ScoreRacks';
import { ScoreUndoButton } from './ScoreUndoButton';

interface ScoreMatchDoneProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  isBusy: boolean;
  isSubmitting: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
  onConfirm: () => Promise<void>;
}

// The race is reached: the result, Confirm to send it, Undo to reopen the last rack, and the
// racks, any of which can still be fixed before the result is sent.
export const ScoreMatchDone = ({
  state,
  setup,
  names,
  isBusy,
  isSubmitting,
  onEvent,
  onConfirm,
}: ScoreMatchDoneProps) => {
  const { t } = useTranslation();

  return (
    <>
      <ScoreDone state={state} setup={setup} names={names} />
      <Button type="button" size="lg" className="w-full" disabled={isBusy} onClick={onConfirm}>
        {isSubmitting && <LoaderCircle className="animate-spin" aria-hidden />}
        {t('liveScoring.done.confirm')}
      </Button>
      <ScoreUndoButton state={state} names={names} isSaving={isBusy} onEvent={onEvent} />
      <ScoreRacks state={state} setup={setup} names={names} isBusy={isBusy} onEvent={onEvent} />
    </>
  );
};
