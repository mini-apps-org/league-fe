import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';

import { CalendarDays } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PermissionGate } from '@/modules/auth';
import { SessionLoadError } from '@/modules/schedule';
import { getSessionSchedulePath, useSession } from '@/modules/session';
import { PageTitle } from '@/shared/components/PageTitle';
import { formatDateRange } from '@/shared/utils/format';

export const SessionDetailPage = () => {
  const { t } = useTranslation();
  const { sessionId = '' } = useParams();
  const sessionQuery = useSession(sessionId);

  if (sessionQuery.isPending) {
    return <Skeleton className="h-14 w-72 max-w-full" aria-busy />;
  }

  if (sessionQuery.isError) {
    return (
      <SessionLoadError
        title={t('admin.sessions.detailTitle')}
        error={sessionQuery.error}
        onRetry={sessionQuery.refetch}
      />
    );
  }

  const session = sessionQuery.data;

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <PageTitle description={formatDateRange(session.starts_on, session.ends_on)}>
        {session.name}
      </PageTitle>
      <PermissionGate required="schedule.read">
        <Button asChild>
          <Link to={getSessionSchedulePath(session.id)}>
            <CalendarDays aria-hidden />
            {t('schedule.open')}
          </Link>
        </Button>
      </PermissionGate>
    </div>
  );
};
