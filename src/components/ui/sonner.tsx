import { useTheme } from 'next-themes';
import { Toaster as Sonner, type ToasterProps } from 'sonner';
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from 'lucide-react';

// TODO vincent: Will move into the custom hook later
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      position="top-center"
      richColors
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius)',
          // richColors reads these. Tinted ground and border from the palette; the text stays
          // the foreground, since green on its soft tint is under 4.5:1.
          '--success-bg': 'var(--success-soft)',
          '--success-border': 'var(--success)',
          '--success-text': 'var(--foreground)',
          '--warning-bg': 'var(--warning-soft)',
          '--warning-border': 'var(--warning)',
          '--warning-text': 'var(--foreground)',
          '--error-bg': 'var(--destructive-soft)',
          '--error-border': 'var(--destructive)',
          '--error-text': 'var(--foreground)',
          '--info-bg': 'var(--primary-soft)',
          '--info-border': 'var(--primary)',
          '--info-text': 'var(--foreground)',
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: 'cn-toast',
          // The icon carries the type's colour.
          success: '[&_[data-icon]]:text-success',
          warning: '[&_[data-icon]]:text-warning-soft-foreground',
          error: '[&_[data-icon]]:text-destructive',
          info: '[&_[data-icon]]:text-primary',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
