// Status tones per README_DESIGN_SYSTEM.md §4.4. A division in play is `active` (blue), so it
// reads apart from one still open for teams (`progress`).
export const STATUS_TONES = ['neutral', 'info', 'progress', 'active', 'done', 'danger'] as const;

export type StatusTone = (typeof STATUS_TONES)[number];

export interface StatusToneStyle {
  variant: 'outline' | 'secondary';
  className: string;
  dotClassName: string;
}

export const STATUS_TONE_STYLE: Record<StatusTone, StatusToneStyle> = {
  neutral: {
    variant: 'outline',
    className: 'border-input text-muted-foreground',
    dotClassName: 'bg-current',
  },
  info: {
    variant: 'secondary',
    className: 'bg-info-soft text-info-soft-foreground',
    dotClassName: 'bg-current',
  },
  progress: {
    variant: 'secondary',
    className: 'bg-warning-soft text-warning-soft-foreground',
    dotClassName: 'bg-warning ring-3 ring-warning/25',
  },
  active: {
    variant: 'secondary',
    className: 'bg-primary-soft text-primary-soft-foreground',
    dotClassName: 'bg-current',
  },
  done: {
    variant: 'secondary',
    className: 'bg-success-soft text-success-soft-foreground',
    dotClassName: 'bg-current',
  },
  danger: {
    variant: 'secondary',
    className: 'bg-destructive-soft text-destructive-soft-foreground',
    dotClassName: 'bg-current',
  },
};
