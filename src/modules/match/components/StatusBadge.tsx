import { useTranslation } from 'react-i18next';

import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import type { StatusTone } from '@/shared/utils/status-colors';

import type { TeamMatchStatus } from '../services/match.type';

const STATUS_TONE: Record<TeamMatchStatus, StatusTone> = {
  scheduled: 'neutral',
  in_progress: 'progress',
  submitted: 'done',
};

interface StatusBadgeProps {
  status: TeamMatchStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const { t } = useTranslation();

  return <StatusDotBadge tone={STATUS_TONE[status]}>{t(`matchStatus.${status}`)}</StatusDotBadge>;
};
