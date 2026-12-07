import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

interface AppMarkProps {
  className?: string;
}

export const AppMark = ({ className }: AppMarkProps) => {
  const { t } = useTranslation();

  return (
    <span
      role="img"
      aria-label={t('app.name')}
      className={cn(
        'inline-flex size-22 items-center justify-center rounded-full bg-primary text-4xl font-bold text-primary-foreground',
        className,
      )}
    >
      8
    </span>
  );
};
