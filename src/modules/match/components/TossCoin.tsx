import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { CoinFace } from '../utils/coin';

// Thin discs between the two faces give the coin its edge when it turns side-on.
const RIM_DEPTHS = [
  '-translate-z-[4px]',
  '-translate-z-[3px]',
  '-translate-z-[2px]',
  '-translate-z-[1px]',
  'translate-z-0',
  'translate-z-[1px]',
  'translate-z-[2px]',
  'translate-z-[3px]',
  'translate-z-[4px]',
];

const FACE_CLASS =
  'absolute inset-0 flex items-center justify-center rounded-full border-6 border-highlight-foreground/20 bg-highlight text-[2.75rem] font-bold text-highlight-foreground shadow-[inset_0_0_0_4px] shadow-highlight-soft backface-hidden dark:text-background';

interface TossCoinProps {
  face: CoinFace;
  label: string;
  isTossing: boolean;
}

// While tossing, `face` is the result the coin lands on: five turns end on heads, five and a
// half on tails (see the coin-spin keyframes in index.css).
export const TossCoin = ({ face, label, isTossing }: TossCoinProps) => {
  const { t } = useTranslation();

  return (
    <div
      role="img"
      aria-label={label}
      className="relative flex h-50 items-end justify-center pb-3 perspective-[800px]"
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute bottom-1 h-3 w-24 rounded-full bg-foreground/15 blur-[3px]',
          isTossing && 'animate-coin-shadow motion-reduce:animate-none',
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'relative size-32 transform-3d',
          isTossing && 'animate-coin-toss motion-reduce:animate-none',
        )}
      >
        <span
          className={cn(
            'absolute inset-0 transform-3d',
            face === 'TAILS' ? 'rotate-x-180 [--coin-turn:1980deg]' : '[--coin-turn:1800deg]',
            isTossing && 'animate-coin-spin motion-reduce:animate-none',
          )}
        >
          {RIM_DEPTHS.map((depth) => (
            <span
              key={depth}
              className={cn('absolute inset-0 rounded-full bg-highlight brightness-75', depth)}
            />
          ))}
          <span className={cn(FACE_CLASS, 'translate-z-[5px]')}>{t('match.coin.headsShort')}</span>
          <span className={cn(FACE_CLASS, '-translate-z-[5px] rotate-x-180')}>
            {t('match.coin.tailsShort')}
          </span>
        </span>
      </span>
    </div>
  );
};
