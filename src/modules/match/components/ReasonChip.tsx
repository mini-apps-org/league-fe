import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { STATUS_TONE_STYLE } from '@/shared/utils/status-colors';

import type { PutUpBlockReason } from '../services/match.type';

type ReasonChipProps = { reason: PutUpBlockReason } | { reason: 'unpaid' };

export const ReasonChip = ({ reason }: ReasonChipProps) => {
  const { t } = useTranslation();

  if (reason === 'unpaid') {
    return (
      <Badge variant="secondary" className={STATUS_TONE_STYLE.progress.className}>
        {t('roster.unpaid')}
      </Badge>
    );
  }

  return <Badge variant="secondary">{t(`putUp.reason.${reason}`)}</Badge>;
};
