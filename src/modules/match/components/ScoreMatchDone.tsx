import { Link } from 'react-router';

import { ChevronRight } from '@/components/icons';
import { Button } from '@/components/ui/button';

import type { MatchSetup, MatchState, PerSide, ScoreEvent } from '../utils/compute-match';
import { ScoreDone } from './ScoreDone';
import { ScoreRacks } from './ScoreRacks';
import { ScoreUndoButton } from './ScoreUndoButton';

// Where the scorekeeper goes once the match is done: the next put-up, or the night.
export interface ScoreNextStep {
  path: string;
  label: string;
}

interface ScoreMatchDoneProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  isBusy: boolean;
  nextStep: ScoreNextStep;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// The race is reached: the result, saved on this phone until the team submits its scorecard,
// the way on, Undo to reopen the last rack, and the racks.
export const ScoreMatchDone = ({
  state,
  setup,
  names,
  isBusy,
  nextStep,
  onEvent,
}: ScoreMatchDoneProps) => {
  return (
    <>
      <ScoreDone state={state} names={names} />
      <Button asChild size="lg" className="w-full">
        <Link to={nextStep.path}>
          {nextStep.label}
          <ChevronRight aria-hidden />
        </Link>
      </Button>
      <ScoreUndoButton state={state} names={names} isSaving={isBusy} onEvent={onEvent} />
      <ScoreRacks state={state} setup={setup} names={names} isBusy={isBusy} onEvent={onEvent} />
    </>
  );
};
