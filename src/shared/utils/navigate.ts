import { ROUTES } from '@/shared/constants';

export const redirectToLogin = (): void => {
  if (window.location.pathname !== ROUTES.LOGIN) {
    window.location.assign(ROUTES.LOGIN);
  }
};
