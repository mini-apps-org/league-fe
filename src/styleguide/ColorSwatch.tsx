import { useCssVariable } from './useCssVariable';

interface ColorSwatchProps {
  variable: string;
  label: string;
}

/** A colour read straight from its CSS variable, with the value the current theme resolves to. */
export const ColorSwatch = ({ variable, label }: ColorSwatchProps) => {
  const value = useCssVariable(variable);

  return (
    <div className="min-w-0 space-y-1">
      <div
        className="h-12 rounded-tile border border-border"
        style={{ background: `var(${variable})` }}
      />
      <p className="truncate text-caption">{label}</p>
      <p className="truncate font-mono text-micro text-muted-foreground">{value}</p>
    </div>
  );
};
