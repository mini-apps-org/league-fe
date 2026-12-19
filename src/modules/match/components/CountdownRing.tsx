import { useTranslation } from 'react-i18next';

import { ProgressRing } from '@/components/icons';

// The ring turns red for the last quarter of the time to answer.
const URGENT_FRACTION = 0.25;

interface CountdownRingProps {
  secondsLeft: number;
  totalSeconds: number;
}

// A ring that empties as the seconds run out, with the seconds left in its centre.
export const CountdownRing = ({ secondsLeft, totalSeconds }: CountdownRingProps) => {
  const { t } = useTranslation();

  return (
    <div
      className="relative mx-auto size-21"
      role="timer"
      aria-label={t('liveScoring.takeover.secondsLeft', { count: secondsLeft })}
    >
      <ProgressRing
        value={secondsLeft / totalSeconds}
        indicatorClassName={
          secondsLeft <= totalSeconds * URGENT_FRACTION ? 'stroke-destructive' : undefined
        }
      />
      <span
        aria-hidden
        className="absolute inset-0 flex flex-col items-center justify-center leading-tight"
      >
        <span className="text-2xl font-bold tabular-nums">{secondsLeft}</span>
        <span className="text-[11px] text-muted-foreground">
          {t('liveScoring.takeover.seconds')}
        </span>
      </span>
    </div>
  );
};
