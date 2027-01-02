import { useTranslation } from 'react-i18next';

import { Info, LoaderCircle, TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ServerErrorAlert } from '@/shared/components/ServerErrorAlert';
import type { ApiRequestError } from '@/shared/utils/errors';

import type { MatchChecks, SchedulePreviewRow } from '../services/schedule.type';
import { isMatchBlockCode, isMatchWarningCode } from '../utils/schedule-issues';

interface MatchChecksPanelProps {
  checks: MatchChecks | undefined;
  error: ApiRequestError | null;
  isChecking: boolean;
}

// What league-be says about a change to a published match before it is saved.
export const MatchChecksPanel = ({ checks, error, isChecking }: MatchChecksPanelProps) => {
  const { t } = useTranslation();

  if (isChecking) {
    return (
      <p role="status" className="flex items-center gap-2 text-body-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        {t('schedule.form.checks.pending')}
      </p>
    );
  }

  if (error) {
    return <ServerErrorAlert title={t('schedule.form.checks.failed')} error={error} />;
  }

  if (!checks) {
    return null;
  }

  const getWarningText = (code: string): string => {
    if (!isMatchWarningCode(code)) {
      return t('schedule.form.checks.warning.unknown');
    }

    if (code === 'PLAYER_CLASH' && checks.clashing_players.length > 0) {
      return t('schedule.form.checks.warning.PLAYER_CLASH_NAMES', {
        names: checks.clashing_players.map((player) => player.full_name).join(', '),
      });
    }

    return t(`schedule.form.checks.warning.${code}`);
  };

  const getRowText = (row: SchedulePreviewRow): string => {
    return row.away_team
      ? t('schedule.form.checks.matchRow', { home: row.home_team.name, away: row.away_team.name })
      : t('schedule.form.checks.byeRow', { team: row.home_team.name });
  };

  return (
    <>
      {checks.blocks.length > 0 && (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden />
          <AlertTitle>{t('schedule.form.checks.blocked')}</AlertTitle>
          <AlertDescription>
            <ul>
              {checks.blocks.map((code) => (
                <li key={code}>
                  {t(`schedule.form.checks.block.${isMatchBlockCode(code) ? code : 'unknown'}`)}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {checks.warnings.length > 0 && (
        <Alert className="border-warning-border bg-warning-soft text-warning-soft-foreground">
          <TriangleAlert aria-hidden />
          <AlertTitle>{t('schedule.form.checks.warnings')}</AlertTitle>
          <AlertDescription className="text-warning-soft-foreground">
            <ul>
              {checks.warnings.map((code) => (
                <li key={code}>{getWarningText(code)}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {checks.swap && (
        <Alert>
          <Info aria-hidden />
          <AlertTitle>{t('schedule.form.checks.swapTitle')}</AlertTitle>
          <AlertDescription>
            <div>{t('schedule.form.checks.before', { row: getRowText(checks.swap.before) })}</div>
            <div>{t('schedule.form.checks.after', { row: getRowText(checks.swap.after) })}</div>
          </AlertDescription>
        </Alert>
      )}
    </>
  );
};
