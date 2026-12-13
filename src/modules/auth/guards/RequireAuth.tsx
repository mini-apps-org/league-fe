import { Navigate, Outlet, useLocation } from 'react-router';

import { AppSkeleton } from '@/shared/components/AppSkeleton';
import { ROUTES } from '@/shared/constants';

import { useMe } from '../services/auth.hook';

export const RequireAuth = () => {
  const location = useLocation();

  const me = useMe();

  if (me.isPending) {
    return <AppSkeleton />;
  }

  if (me.isError) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};
