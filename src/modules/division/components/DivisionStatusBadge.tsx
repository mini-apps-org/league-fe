import { useTranslation } from 'react-i18next';

import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import type { StatusTone } from '@/shared/utils/status-colors';

import type { DivisionStatus } from '../services/division.type';

const STATUS_TONE: Record<DivisionStatus, StatusTone> = {
  DRAFT: 'neutral',
  OPEN: 'progress',
  IN_PLAY: 'primary',
  COMPLETED: 'done',
};

interface DivisionStatusBadgeProps {
  status: DivisionStatus;
}

export const DivisionStatusBadge = ({ status }: DivisionStatusBadgeProps) => {
  const { t } = useTranslation();

  return (
    <StatusDotBadge tone={STATUS_TONE[status]}>{t(`divisions.status.${status}`)}</StatusDotBadge>
  );
};
