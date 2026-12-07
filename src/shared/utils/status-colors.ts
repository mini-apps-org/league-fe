// A division in play is blue, so it reads apart from one still open for teams.
export type StatusTone = 'neutral' | 'progress' | 'primary' | 'done' | 'danger';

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
  progress: {
    variant: 'secondary',
    className: 'bg-highlight-soft text-highlight-foreground',
    dotClassName: 'bg-highlight ring-3 ring-highlight/25',
  },
  primary: {
    variant: 'secondary',
    className: 'bg-primary-soft text-primary',
    dotClassName: 'bg-current',
  },
  done: {
    variant: 'secondary',
    className: 'bg-success-soft text-success',
    dotClassName: 'bg-current',
  },
  danger: {
    variant: 'secondary',
    className: 'bg-destructive-soft text-destructive',
    dotClassName: 'bg-current',
  },
};
