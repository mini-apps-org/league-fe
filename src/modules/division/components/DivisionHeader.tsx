import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { ArrowLeft, CalendarDays, Pencil, Plus } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/shared/components/PageTitle';
import { ROUTES } from '@/shared/constants';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { useDivisionLabels } from '../hooks/useDivisionLabels';
import type { Division } from '../services/division.type';
import { DivisionStatusBadge } from './DivisionStatusBadge';

interface DivisionHeaderProps {
  division: Division;
  // Each is set only when the admin holds the permission.
  schedulePath?: string;
  onEdit?: () => void;
  onCreateTeam?: () => void;
}

// Desktop: name, status, "Fall 2026 · 8-Ball · Tuesdays at 19:30" and the actions. Phone: back
// to Divisions, name, session and an Edit icon; New team sits under the settings instead.
export const DivisionHeader = ({
  division,
  schedulePath,
  onEdit,
  onCreateTeam,
}: DivisionHeaderProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { getFormatLabel, getNightLabel } = useDivisionLabels();

  const getWeeklyNight = (): string => {
    if (division.play_day === null) {
      return getNightLabel(null);
    }

    const night = t(`divisions.detail.weekly.${division.play_day}`);

    if (division.start_time === null) {
      return night;
    }

    return t('divisions.detail.weeklyAt', { night, time: division.start_time });
  };

  if (isMobile) {
    return (
      <div className="flex flex-col gap-2">
        <Button asChild variant="ghost" size="sm" className="self-start">
          <Link to={ROUTES.ADMIN_DIVISIONS} aria-label={t('divisions.detail.backLabel')}>
            <ArrowLeft aria-hidden />
            {t('divisions.detail.back')}
          </Link>
        </Button>
        <div className="flex items-start justify-between gap-3">
          <PageTitle
            description={t('divisions.detail.mobileSubtitle', { session: division.session_name })}
          >
            {division.name}
          </PageTitle>
          <div className="flex shrink-0 gap-2">
            {schedulePath !== undefined && (
              <Button asChild variant="outline" size="icon">
                <Link
                  to={schedulePath}
                  aria-label={t('schedule.openLabel', { name: division.name })}
                >
                  <CalendarDays aria-hidden />
                </Link>
              </Button>
            )}
            {onEdit !== undefined && (
              <Button
                variant="outline"
                size="icon"
                aria-label={t('divisions.detail.editLabel', { name: division.name })}
                onClick={onEdit}
              >
                <Pencil aria-hidden />
              </Button>
            )}
          </div>
        </div>
        <span>
          <DivisionStatusBadge status={division.status} />
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <PageTitle
        description={t('divisions.detail.subtitle', {
          session: division.session_name,
          format: getFormatLabel(division.format),
          night: getWeeklyNight(),
        })}
      >
        <span className="flex flex-wrap items-center gap-3">
          {division.name}
          <DivisionStatusBadge status={division.status} />
        </span>
      </PageTitle>
      <div className="flex flex-wrap items-center gap-2">
        {schedulePath !== undefined && (
          <Button asChild variant="outline">
            <Link to={schedulePath}>
              <CalendarDays aria-hidden />
              {t('schedule.open')}
            </Link>
          </Button>
        )}
        {onEdit !== undefined && (
          <Button variant="outline" onClick={onEdit}>
            <Pencil aria-hidden />
            {t('divisions.detail.editSettings')}
          </Button>
        )}
        {onCreateTeam !== undefined && (
          <Button onClick={onCreateTeam}>
            <Plus aria-hidden />
            {t('teams.create.open')}
          </Button>
        )}
      </div>
    </div>
  );
};
