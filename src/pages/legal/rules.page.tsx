import { useTranslation } from 'react-i18next';

import { LegalPageLayout } from '@/pages/layout/legal.layout';

export const RulesPage = () => {
  const { t } = useTranslation();

  return <LegalPageLayout title={t('rules.title')} body={t('rules.body')} />;
};
