import { ColorSwatch } from './ColorSwatch';
import { Section } from './Section';

const SCALES = ['neutral', 'brand', 'highlight', 'success', 'warning', 'danger', 'info'] as const;

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'contrast'] as const;

export const ScaleSection = () => {
  return (
    <Section
      title="Colour scales"
      note="§3. Primitives in scales.css: no utility reads them, only the semantic tokens do."
    >
      <div className="space-y-6">
        {SCALES.map((scale) => {
          return (
            <div key={scale} className="space-y-2">
              <h3 className="text-heading">{scale}</h3>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-13">
                {STEPS.map((step) => {
                  return (
                    <ColorSwatch key={step} variable={`--${scale}-${step}`} label={String(step)} />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
};
