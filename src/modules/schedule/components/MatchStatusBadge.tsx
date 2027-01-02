import { useTranslation } from 'react-i18next';

import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import type { StatusTone } from '@/shared/utils/status-colors';

import type { ScheduleMatch } from '../services/schedule.type';

const STATUS_TONE = {
  IN_PROGRESS: 'progress',
  PENDING_VERIFICATION: 'info',
  PUBLISHED: 'active',
} as const satisfies Partial<Record<ScheduleMatch['status'], StatusTone>>;

interface MatchStatusBadgeProps {
  match: ScheduleMatch;
  isNotPlayed: boolean;
}

// A draft or upcoming match is the normal case, so it shows no status.
export const MatchStatusBadge = ({ match, isNotPlayed }: MatchStatusBadgeProps) => {
  const { t } = useTranslation();
  const { status } = match;

  return (
    <span className="flex flex-wrap items-center gap-1">
      {isNotPlayed && (
        <StatusDotBadge tone="neutral">{t('schedule.matchStatus.notPlayed')}</StatusDotBadge>
      )}
      {status !== 'DRAFT' && status !== 'SCHEDULED' && (
        <StatusDotBadge tone={STATUS_TONE[status]}>
          {t(`schedule.matchStatus.${status}`)}
        </StatusDotBadge>
      )}
      {match.is_makeup && <StatusDotBadge tone="info">{t('schedule.match.makeup')}</StatusDotBadge>}
    </span>
  );
};
