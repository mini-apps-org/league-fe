import type { ReactNode } from 'react';

interface SectionProps {
  title: string;
  note?: string;
  children: ReactNode;
}

export const Section = ({ title, note, children }: SectionProps) => {
  return (
    <section className="space-y-4 border-t border-border pt-8">
      <div className="space-y-1">
        <h2 className="text-title-sm">{title}</h2>
        {note && <p className="text-body-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
};
