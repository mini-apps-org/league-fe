import { cn } from 'cn';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import type { MatchSide } from '../services/match.type';
import type { CoinFace } from '../utils/coin';
import { flipCoin, getOtherSide, getTossWinner } from '../utils/coin';
import { TossCoin } from './TossCoin';

// A little longer than the coin animations in index.css, so the coin has landed.
const FLIP_MS = 1250;

const COIN_FACES: CoinFace[] = ['HEADS', 'TAILS'];

interface CoinFlipProps {
  homeName: string;
  awayName: string;
  isSaving?: boolean;
  onContinue: (firstPutUp: MatchSide) => void;
}

// The toss is never sent to league-be: only the side that puts up first is. Reloading
// before Continue starts the toss over.
export const CoinFlip = ({ homeName, awayName, isSaving = false, onContinue }: CoinFlipProps) => {
  const { t } = useTranslation();
  const [call, setCall] = useState<CoinFace>('HEADS');
  const [coinFace, setCoinFace] = useState<CoinFace | null>(null);
  const [tossFace, setTossFace] = useState<CoinFace | null>(null);
  const [firstPutUp, setFirstPutUp] = useState<MatchSide>('HOME');
  const flipTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const getTeamNameBySide = (side: MatchSide): string => {
    return side === 'HOME' ? homeName : awayName;
  };

  const getFaceLabel = (coinFace: CoinFace): string => {
    return coinFace === 'HEADS' ? t('match.coin.heads') : t('match.coin.tails');
  };

  // The face is picked before the toss, so the animation can land on it; it is revealed
  // once the coin is down.
  const handleFlip = () => {
    const result = flipCoin();

    setTossFace(result);
    flipTimerRef.current = window.setTimeout(() => {
      setCoinFace(result);
      setFirstPutUp(getTossWinner(call, result));
      setTossFace(null);
    }, FLIP_MS);
  };

  const isFlipping = tossFace !== null;

  const winner = coinFace === null ? null : getTossWinner(call, coinFace);
  const showCoinFace = coinFace ?? 'HEADS';
  const restingFace = tossFace ?? showCoinFace;

  let coinLabel = t('match.coin.coin');

  if (isFlipping) {
    coinLabel = t('match.coin.flippingAria');
  } else if (coinFace !== null) {
    coinLabel = t('match.coin.shows', { coinFace: getFaceLabel(coinFace) });
  }

  return (
    <div className="flex flex-col gap-4">
      <section
        aria-labelledby="coin-flip-title"
        className="flex flex-col gap-3 rounded-sheet border border-line bg-card p-4"
      >
        <div className="flex flex-col gap-0.5 text-center">
          <h2 id="coin-flip-title" className="text-[17px] font-semibold">
            {winner === null
              ? t('match.coin.title')
              : t('match.coin.wonToss', {
                  coinFace: getFaceLabel(showCoinFace),
                  team: getTeamNameBySide(winner),
                })}
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {winner === null
              ? t('match.coin.callHint', { team: awayName })
              : t('match.coin.called', {
                  team: awayName,
                  call: getFaceLabel(call).toLocaleLowerCase(),
                })}
          </p>
        </div>
        <div aria-live="polite">
          <TossCoin face={restingFace} label={coinLabel} isTossing={isFlipping} />
        </div>

        {winner === null ? (
          <ToggleGroup
            type="single"
            variant="outline"
            size="lg"
            spacing={2}
            value={call}
            disabled={isFlipping}
            aria-label={t('match.coin.callGroup')}
            className="grid w-full grid-cols-2"
            onValueChange={(value) => {
              if (value === 'HEADS' || value === 'TAILS') {
                setCall(value);
              }
            }}
          >
            {COIN_FACES.map((coinFace) => (
              <ToggleGroupItem
                key={coinFace}
                value={coinFace}
                className="font-semibold data-[state=on]:border-primary data-[state=on]:bg-primary-soft data-[state=on]:text-primary"
              >
                {getFaceLabel(coinFace)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : (
          <>
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 text-sm font-semibold">
                {t('match.coin.chooseLegend', { team: getTeamNameBySide(winner) })}
              </legend>
              {[winner, getOtherSide(winner)].map((side) => (
                <label
                  key={side}
                  className={cn(
                    'flex min-h-14 cursor-pointer items-center gap-3 rounded-card border px-3.5 py-2',
                    firstPutUp === side ? 'border-primary bg-primary-soft' : 'border-line',
                  )}
                >
                  <input
                    type="radio"
                    name="first-put-up"
                    className="size-5 shrink-0 accent-primary"
                    checked={firstPutUp === side}
                    onChange={() => {
                      setFirstPutUp(side);
                    }}
                  />
                  <span className="flex flex-col leading-tight font-semibold">
                    {t('match.coin.putsUpFirst', { team: getTeamNameBySide(side) })}
                    <span className="text-xs font-normal text-muted-foreground">
                      {side === winner ? t('match.coin.showFirst') : t('match.coin.answerPick')}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="text-[13px] text-muted-foreground">{t('match.coin.alternateNote')}</p>
          </>
        )}
      </section>

      {winner === null ? (
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={isFlipping}
          onClick={handleFlip}
        >
          {isFlipping ? t('match.coin.flipping') : t('match.coin.flip')}
        </Button>
      ) : (
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={isSaving}
          onClick={() => {
            onContinue(firstPutUp);
          }}
        >
          {t('match.coin.continue')}
        </Button>
      )}
    </div>
  );
};
