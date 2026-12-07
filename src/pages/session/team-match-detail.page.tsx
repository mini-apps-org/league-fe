import { useTranslation } from 'react-i18next';

import { PageTitle } from '@/shared/components/PageTitle';

export const TeamMatchDetailPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      <PageTitle>{t('admin.sessions.matchTitle')}</PageTitle>
      <p className="text-sm text-muted-foreground">{t('common.comingSoon')}</p>
    </div>
  );
};
