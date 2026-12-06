import { useTranslation } from 'react-i18next';

import { LegalPageLayout } from '@/pages/layout/legal.layout';

export const PrivacyPage = () => {
  const { t } = useTranslation();

  return <LegalPageLayout title={t('privacy.title')} body={t('privacy.body')} />;
};
