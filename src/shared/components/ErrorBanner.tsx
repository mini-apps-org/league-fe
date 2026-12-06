import { useTranslation } from 'react-i18next';

import { TriangleAlert } from '@/components/icons';
import { Alert, AlertAction, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { messageFor } from '@/shared/utils/errors';

interface ErrorBannerProps {
  error: unknown;
  onRetry?: () => void;
}

export const ErrorBanner = ({ error, onRetry }: ErrorBannerProps) => {
  const { t } = useTranslation();

  return (
    <Alert variant="destructive">
      <TriangleAlert aria-hidden />
      <AlertDescription>{messageFor(error)}</AlertDescription>
      {onRetry !== undefined && (
        <AlertAction>
          <Button variant="outline" onClick={onRetry}>
            {t('common.retry')}
          </Button>
        </AlertAction>
      )}
    </Alert>
  );
};
