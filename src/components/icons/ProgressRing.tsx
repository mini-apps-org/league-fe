import { cn } from 'cn';

const RING_SIZE = 84;
const RING_CENTER = RING_SIZE / 2;
const RING_STROKE = 6;
const RING_RADIUS = RING_CENTER - RING_STROKE;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

interface ProgressRingProps {
  // The part of the ring drawn, from 0 (empty) to 1 (full), clockwise from the top.
  value: number;
  // The colour of the drawn part, e.g. `stroke-primary`.
  indicatorClassName?: string;
}

export const ProgressRing = ({ value, indicatorClassName }: ProgressRingProps) => {
  return (
    <svg
      aria-hidden
      width={RING_SIZE}
      height={RING_SIZE}
      viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
      className="-rotate-90"
    >
      <circle
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={RING_RADIUS}
        fill="none"
        strokeWidth={RING_STROKE}
        className="stroke-border"
      />
      <circle
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={RING_RADIUS}
        fill="none"
        strokeWidth={RING_STROKE}
        strokeLinecap="round"
        strokeDasharray={RING_LENGTH}
        strokeDashoffset={RING_LENGTH * (1 - value)}
        className={cn(
          'stroke-primary motion-safe:transition-[stroke-dashoffset] motion-safe:duration-250 motion-safe:ease-linear',
          indicatorClassName,
        )}
      />
    </svg>
  );
};
