import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

import type { PerSide, ScoreEvent } from '../utils/compute-match';
import { LagDrawer } from './LagDrawer';

interface ScorePrelagProps {
  names: PerSide<string>;
  teamNames: PerSide<string>;
  skillLevels: PerSide<number>;
  isBusy: boolean;
  onEvent: (event: ScoreEvent) => Promise<void>;
}

// Before the lag: no racks yet, and the sheet that records who won the lag.
export const ScorePrelag = ({
  names,
  teamNames,
  skillLevels,
  isBusy,
  onEvent,
}: ScorePrelagProps) => {
  const { t } = useTranslation();
  const [isLagOpen, setIsLagOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col items-center gap-1.5 rounded-sheet border border-line bg-card px-5 py-7 text-center">
        <span
          aria-hidden
          className="mb-1.5 flex size-12 items-center justify-center rounded-card bg-highlight-soft text-[13px] font-bold tracking-wide text-highlight-foreground"
        >
          {t('liveScoring.badge.LAG')}
        </span>
        <h2 className="text-[17px] font-semibold">{t('liveScoring.prelag.title')}</h2>
        <p className="text-muted-foreground">{t('liveScoring.prelag.body')}</p>
      </div>
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={isBusy}
        onClick={() => {
          setIsLagOpen(true);
        }}
      >
        {t('liveScoring.prelag.selectLag')}
      </Button>

      {isLagOpen && (
        <LagDrawer
          names={names}
          teamNames={teamNames}
          skillLevels={skillLevels}
          onStart={async (side) => {
            setIsLagOpen(false);
            await onEvent({ type: 'LAG_WON', side });
          }}
          onClose={() => {
            setIsLagOpen(false);
          }}
        />
      )}
    </>
  );
};
