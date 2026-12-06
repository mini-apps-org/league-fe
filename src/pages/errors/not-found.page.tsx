import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { StatusScreen } from '@/shared/components/StatusScreen';
import { ROUTES } from '@/shared/constants';

export const NotFoundPage = () => {
  const { t } = useTranslation();

  return (
    <StatusScreen
      mark="404"
      title={t('notFound.title')}
      body={t('notFound.body')}
      action={
        <Button asChild size="lg">
          <Link to={ROUTES.HOME}>{t('notFound.backHome')}</Link>
        </Button>
      }
    />
  );
};
