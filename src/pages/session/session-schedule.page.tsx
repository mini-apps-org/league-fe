import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';
import { SessionLoadError, SessionScheduleView } from '@/modules/schedule';
import { useSession } from '@/modules/session';

export const SessionSchedulePage = () => {
  const { t } = useTranslation();
  const { sessionId = '' } = useParams();
  const sessionQuery = useSession(sessionId);

  if (sessionQuery.isPending) {
    return (
      <div className="flex flex-col gap-5" aria-busy>
        <Skeleton className="h-14 w-72 max-w-full" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (sessionQuery.isError) {
    return (
      <SessionLoadError
        title={t('schedule.title')}
        error={sessionQuery.error}
        onRetry={sessionQuery.refetch}
      />
    );
  }

  return <SessionScheduleView session={sessionQuery.data} />;
};
