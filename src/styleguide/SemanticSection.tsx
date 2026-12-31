import { NEUTRAL_COLORS } from '@/shared/design-system';

import { ColorSwatch } from './ColorSwatch';
import { Section } from './Section';

export const SemanticSection = () => {
  return (
    <Section title="Neutral tokens" note="§4.1. Surfaces, text and borders.">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {NEUTRAL_COLORS.map((token) => {
          return <ColorSwatch key={token} variable={`--${token}`} label={token} />;
        })}
      </div>
    </Section>
  );
};
