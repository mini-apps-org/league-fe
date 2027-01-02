import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { formatDateRange } from '@/shared/utils/format';

import type { Session } from '../services/session.type';
import { SessionStatusBadge } from './SessionStatusBadge';

interface SessionCardProps {
  session: Session;
  href: string;
}

export const SessionCard = ({ session, href }: SessionCardProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between gap-2">
        <Link to={href} className="truncate font-semibold text-foreground">
          {session.name}
        </Link>
        <SessionStatusBadge status={session.status} />
      </span>
      <span className="text-sm text-muted-foreground">
        {formatDateRange(session.starts_on, session.ends_on)}
      </span>
      <span className="flex items-center gap-3 text-xs text-muted-foreground">
        {session.week_count > 0
          ? t('admin.sessions.weeksScheduled', { count: session.week_count })
          : t('admin.sessions.noWeeks')}
        {session.is_active && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary-text">
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            {t('admin.sessions.active')}
          </span>
        )}
      </span>
    </div>
  );
};
