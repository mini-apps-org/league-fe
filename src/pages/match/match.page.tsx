import { useTranslation } from 'react-i18next';

import { PageTitle } from '@/shared/components/PageTitle';

export const MatchPage = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      <PageTitle>{t('match.title')}</PageTitle>
      <p className="text-sm text-muted-foreground">{t('common.comingSoon')}</p>
    </div>
  );
};
