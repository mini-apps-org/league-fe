import { useState } from 'react';

import type { PutUpCandidate } from '../services/match.type';
import { hasDeclinedToReplay } from '../utils/put-up';

export type PutUpStep = 'FIRST' | 'SECOND';

export interface PutUpPicks {
  firstPick: PutUpCandidate | null;
  secondPick: PutUpCandidate | null;
  // Sets the pick of the step being shown.
  setPick: (candidate: PutUpCandidate | null) => void;
}

// The two picks of a put-up. A replay player who declined drops out of the pick, without an
// effect: the pick is read through the night's declined list.
export const usePutUpPicks = (step: PutUpStep, declinedIds: string[]): PutUpPicks => {
  const [firstChoice, setFirstChoice] = useState<PutUpCandidate | null>(null);
  const [secondChoice, setSecondChoice] = useState<PutUpCandidate | null>(null);

  return {
    firstPick: hasDeclinedToReplay(firstChoice, declinedIds) ? null : firstChoice,
    secondPick: hasDeclinedToReplay(secondChoice, declinedIds) ? null : secondChoice,
    setPick: step === 'FIRST' ? setFirstChoice : setSecondChoice,
  };
};
