import type { TypeRole } from '@/shared/design-system';

import { Section } from './Section';

// Literal class names, so Tailwind's scanner sees every role (a built `text-${role}` it wouldn't).
const TYPE_ROLE_CLASS: Record<TypeRole, string> = {
  display: 'text-display',
  'title-lg': 'text-title-lg',
  title: 'text-title',
  'title-sm': 'text-title-sm',
  heading: 'text-heading',
  'body-lg': 'text-body-lg',
  body: 'text-body',
  'body-sm': 'text-body-sm',
  caption: 'text-caption',
  micro: 'text-micro',
};

const WEIGHTS = [
  { name: 'Regular 400', className: 'font-normal' },
  { name: 'Medium 500', className: 'font-medium' },
  { name: 'Semibold 600', className: 'font-semibold' },
  { name: 'Bold 700', className: 'font-bold' },
] as const;

const SAMPLE = 'Đêm thi đấu 7 · Race to 5';

export const TypeSection = () => {
  return (
    <Section
      title="Typography"
      note="§6. Be Vietnam Pro. One role utility sets size, line height, weight and tracking."
    >
      <div className="divide-y divide-border rounded-card border border-border bg-card">
        {Object.entries(TYPE_ROLE_CLASS).map(([role, className]) => {
          return (
            <div key={role} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:items-baseline">
              <code className="font-mono text-caption text-muted-foreground">{className}</code>
              <p className={className}>{SAMPLE}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {WEIGHTS.map((weight) => {
          return (
            <div key={weight.name} className="rounded-card border border-border bg-card p-4">
              <p className={`text-heading ${weight.className}`}>Aa Ăă Ơơ 0123</p>
              <code className="font-mono text-caption text-muted-foreground">
                {weight.className} · {weight.name}
              </code>
            </div>
          );
        })}
      </div>

      <p className="tabular text-body">
        <code className="font-mono text-caption text-muted-foreground">tabular</code> 1111 · 8888
      </p>
    </Section>
  );
};
