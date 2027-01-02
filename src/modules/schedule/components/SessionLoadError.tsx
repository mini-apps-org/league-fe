import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { ArrowLeft, Search } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';
import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, isNotFoundError } from '@/shared/utils/errors';

import { ScheduleLoadError } from './ScheduleLoadError';

// league-be answers a malformed id with 400001 and an unknown one with 404001.
const isMissingSession = (err: unknown): boolean => {
  return isNotFoundError(err) || (isApiError(err) && err.code === ERROR_CODE.VALIDATION_FAILED);
};

interface SessionLoadErrorProps {
  title: string;
  error: unknown;
  onRetry: () => Promise<unknown>;
}

export const SessionLoadError = ({ title, error, onRetry }: SessionLoadErrorProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      <PageTitle>{title}</PageTitle>
      {isMissingSession(error) ? (
        <StateCard
          icon={Search}
          title={t('schedule.error.notFoundTitle')}
          body={t('schedule.error.notFoundBody')}
          action={
            <Button asChild variant="outline">
              <Link to={ROUTES.ADMIN_SESSIONS}>
                <ArrowLeft aria-hidden />
                {t('schedule.error.backToSessions')}
              </Link>
            </Button>
          }
        />
      ) : (
        <ScheduleLoadError onRetry={onRetry} />
      )}
    </div>
  );
};
