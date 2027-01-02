import { useTranslation } from 'react-i18next';

import { TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { StateCard } from '@/shared/components/StateCard';

interface ScheduleLoadErrorProps {
  bordered?: boolean;
  onRetry: () => Promise<unknown>;
}

export const ScheduleLoadError = ({ bordered = true, onRetry }: ScheduleLoadErrorProps) => {
  const { t } = useTranslation();

  return (
    <StateCard
      icon={TriangleAlert}
      tone="destructive"
      bordered={bordered}
      title={t('schedule.error.title')}
      body={t('schedule.error.body')}
      action={
        <Button
          variant="outline"
          onClick={async () => {
            await onRetry();
          }}
        >
          {t('common.retry')}
        </Button>
      }
    />
  );
};
