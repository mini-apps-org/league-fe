import { cn } from 'cn';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import type { MatchSide } from '../services/match.type';
import type { PerSide } from '../utils/compute-match';

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];

interface LagDrawerProps {
  names: PerSide<string>;
  teamNames: PerSide<string>;
  skillLevels: PerSide<number>;
  onStart: (lagWinner: MatchSide) => void;
  onClose: () => void;
}

// Who won the lag; they break rack 1. Mounted only while open, so the pick starts fresh.
export const LagDrawer = ({ names, teamNames, skillLevels, onStart, onClose }: LagDrawerProps) => {
  const { t } = useTranslation();
  const [lagWinner, setLagWinner] = useState<MatchSide>('HOME');

  return (
    <ResponsiveDrawer
      title={t('liveScoring.lag.title')}
      description={t('liveScoring.lag.description')}
      footer={
        <>
          <Button
            type="button"
            size="lg"
            onClick={() => {
              onStart(lagWinner);
            }}
          >
            {t('liveScoring.lag.start')}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            {t('common.cancel')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="sr-only">{t('liveScoring.lag.legend')}</legend>
        {MATCH_SIDES.map((side) => (
          <label
            key={side}
            htmlFor={`lag-winner-${side}`}
            aria-label={names[side]}
            className={cn(
              'flex min-h-14 cursor-pointer items-center gap-3 rounded-card border px-3.5 py-2',
              lagWinner === side ? 'border-primary bg-primary-soft' : 'border-border',
            )}
          >
            <input
              id={`lag-winner-${side}`}
              type="radio"
              name="lag-winner"
              className="size-5 shrink-0 accent-primary"
              checked={lagWinner === side}
              onChange={() => {
                setLagWinner(side);
              }}
            />
            <span className="flex flex-col leading-tight">
              <span className="font-semibold">{names[side]}</span>
              <span className="text-xs text-muted-foreground">
                {t('liveScoring.lag.option', { team: teamNames[side], sl: skillLevels[side] })}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </ResponsiveDrawer>
  );
};
