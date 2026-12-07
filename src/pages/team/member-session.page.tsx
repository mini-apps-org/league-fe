import { useTranslation } from 'react-i18next';

import { PageTitle } from '@/shared/components/PageTitle';

export const MemberSessionPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      <PageTitle>{t('memberSession.title')}</PageTitle>
      <p className="text-sm text-muted-foreground">{t('common.comingSoon')}</p>
    </div>
  );
};
