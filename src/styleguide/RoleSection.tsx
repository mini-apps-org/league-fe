import { COLOR_ROLES, type ColorRole } from '@/shared/design-system';

import { getContrastRatio } from './contrast';
import { Section } from './Section';
import { useCssVariable } from './useCssVariable';

interface ContrastProps {
  foreground: string;
  background: string;
  minimum: number;
}

const Contrast = ({ foreground, background, minimum }: ContrastProps) => {
  const ratio = getContrastRatio(useCssVariable(foreground), useCssVariable(background));

  if (!ratio) {
    return null;
  }

  return (
    <span
      className={ratio >= minimum ? 'text-success-text' : 'font-semibold text-destructive-text'}
    >
      {ratio.toFixed(2)}:1
    </span>
  );
};

interface RoleRowProps {
  role: ColorRole;
}

const RoleRow = ({ role }: RoleRowProps) => {
  const v = (token: string) => `var(--${role}${token})`;

  return (
    <div className="grid gap-3 rounded-card border border-border bg-card p-4 sm:grid-cols-4">
      <p className="text-heading sm:col-span-4">{role}</p>

      <div className="space-y-1">
        <div
          className="flex h-10 items-center justify-center rounded-lg text-body font-medium"
          style={{ background: v(''), color: v('-foreground') }}
        >
          {role}
        </div>
        <div
          className="flex h-10 items-center justify-center rounded-lg text-body font-medium"
          style={{ background: v('-hover'), color: v('-foreground') }}
        >
          hover
        </div>
        <p className="text-micro text-muted-foreground">
          foreground on solid{' '}
          <Contrast foreground={`--${role}-foreground`} background={`--${role}`} minimum={4.5} />
        </p>
      </div>

      <div className="space-y-1">
        <div
          className="flex h-10 items-center justify-center rounded-lg border text-body"
          style={{
            background: v('-soft'),
            color: v('-soft-foreground'),
            borderColor: v('-border'),
          }}
        >
          soft
        </div>
        <div
          className="flex h-10 items-center justify-center rounded-lg text-body"
          style={{ background: v('-soft-hover'), color: v('-soft-foreground') }}
        >
          soft hover
        </div>
        <p className="text-micro text-muted-foreground">
          soft-foreground on soft{' '}
          <Contrast
            foreground={`--${role}-soft-foreground`}
            background={`--${role}-soft`}
            minimum={4.5}
          />
        </p>
      </div>

      <div className="space-y-1">
        <p className="text-body font-medium" style={{ color: v('-text') }}>
          {role}-text on the page
        </p>
        <p className="text-micro text-muted-foreground">
          text on background{' '}
          <Contrast foreground={`--${role}-text`} background="--background" minimum={4.5} />
        </p>
      </div>

      <div className="space-y-1">
        <span className="inline-block size-4 rounded-full" style={{ background: v('') }} />
        <p className="text-micro text-muted-foreground">
          solid on background{' '}
          <Contrast foreground={`--${role}`} background="--background" minimum={3} />
        </p>
      </div>
    </div>
  );
};

export const RoleSection = () => {
  return (
    <Section
      title="Colour roles"
      note="§4.2 and the §11 contrast pairs, measured live. Red ratios miss the minimum; league's recorded exceptions are in the League theme section."
    >
      <div className="space-y-3">
        {COLOR_ROLES.map((role) => {
          return <RoleRow key={role} role={role} />;
        })}
      </div>
    </Section>
  );
};
