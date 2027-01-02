import { useTranslation } from 'react-i18next';

import { StatusDotBadge } from '@/shared/components/StatusDotBadge';
import type { StatusTone } from '@/shared/utils/status-colors';

import type { SessionSchedule } from '../services/schedule.type';

interface ScheduleStateBadgeProps {
  division: SessionSchedule;
}

export const ScheduleStateBadge = ({ division }: ScheduleStateBadgeProps) => {
  const { t } = useTranslation();
  const issueCount = division.blocking_count + division.warning_count;

  if (division.state === 'NONE') {
    return (
      <StatusDotBadge tone="neutral">
        {t(division.team_count === 0 ? 'schedule.state.noTeams' : 'schedule.state.NONE')}
      </StatusDotBadge>
    );
  }

  const state = t(`schedule.state.${division.state}`);
  const stateTone: StatusTone = division.state === 'PUBLISHED' ? 'active' : 'neutral';

  return (
    <StatusDotBadge tone={issueCount > 0 ? 'progress' : stateTone}>
      {issueCount > 0 ? t('schedule.state.withIssues', { state, count: issueCount }) : state}
    </StatusDotBadge>
  );
};
