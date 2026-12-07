import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';

import { Lock } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';

import { useHasRole } from '../hooks/useHasRole';
import { useMe } from '../services/auth.hook';
import type { Role } from '../services/auth.type';

interface RequireRoleProps {
  allowed: Role[];
}

export const RequireRole = ({ allowed }: RequireRoleProps) => {
  const { t } = useTranslation();
  const { isPending } = useMe();
  const hasRole = useHasRole(allowed);

  if (isPending) {
    return <Skeleton className="h-64 w-full rounded-card" />;
  }

  if (!hasRole) {
    return (
      <StateCard
        icon={Lock}
        title={t('auth.unauthorized')}
        body={t('auth.unauthorizedBody')}
        action={
          <Button variant="outline" asChild>
            <Link to={ROUTES.HOME}>{t('auth.backToSchedule')}</Link>
          </Button>
        }
      />
    );
  }

  return <Outlet />;
};
