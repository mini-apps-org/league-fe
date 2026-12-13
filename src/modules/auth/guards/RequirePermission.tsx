import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';

import { Lock } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';

import { useHasPermission } from '../hooks/usePermissions';
import { useMe } from '../services/auth.hook';
import type { Permission } from '../services/auth.type';

interface RequirePermissionProps {
  required: Permission;
}

// Gates a route on a league-be permission code rather than a role, so who may open it
// follows the role grants in the database.
export const RequirePermission = ({ required }: RequirePermissionProps) => {
  const { t } = useTranslation();
  const { isPending } = useMe();
  const hasPermission = useHasPermission(required);

  if (isPending) {
    return <Skeleton className="h-64 w-full rounded-card" />;
  }

  if (!hasPermission) {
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
