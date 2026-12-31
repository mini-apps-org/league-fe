import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import { STATUS_TONES } from '@/shared/utils/status-colors';

import { Section } from './Section';

const RADII = [
  'rounded-sm',
  'rounded-md',
  'rounded-lg',
  'rounded-xl',
  'rounded-2xl',
  'rounded-chip',
  'rounded-tile',
  'rounded-card',
  'rounded-sheet',
] as const;

export const ShapeSection = () => {
  return (
    <>
      <Section title="Radius" note="§8. Every radius derives from --radius (0.5rem).">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-9">
          {RADII.map((radius) => {
            return (
              <div key={radius} className="space-y-1">
                <div className={`h-16 border border-primary-border bg-primary-soft ${radius}`} />
                <code className="font-mono text-micro text-muted-foreground">{radius}</code>
              </div>
            );
          })}
        </div>
      </Section>

      <Section
        title="Status tones"
        note="§4.4. StatusDotBadge with STATUS_TONE_STYLE; each record state maps to one tone."
      >
        <div className="flex flex-wrap gap-2">
          {STATUS_TONES.map((tone) => {
            return (
              <StatusDotBadge key={tone} tone={tone}>
                {tone}
              </StatusDotBadge>
            );
          })}
        </div>
      </Section>
    </>
  );
};
