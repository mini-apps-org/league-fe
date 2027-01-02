import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import type { MatchTeamOption } from '../hooks/useMatchOptions';
import type { ScheduleState } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { findDoubleBooking, findFreeTeam, type MatchFormValues } from '../utils/match-form';
import type { ScheduleWeek } from '../utils/season-grid';

interface MatchClashAlertProps {
  teams: MatchTeamOption[];
  week: ScheduleWeek;
  // Null for a new match.
  matchId: string | null;
  state: ScheduleState;
}

// A chosen team that already plays, or sits out, this week. A draft may still be saved that way:
// two teams can only trade places one match at a time.
export const MatchClashAlert = ({ teams, week, matchId, state }: MatchClashAlertProps) => {
  const { t } = useTranslation();
  const form = useFormContext<MatchFormValues>();
  const [homeTeamId, awayTeamId] = useWatch({
    control: form.control,
    name: ['homeTeamId', 'awayTeamId'],
  });
  const chosen = { homeTeamId, awayTeamId };
  const clash = findDoubleBooking(chosen, week, matchId);

  if (!clash) {
    return null;
  }

  const team = teams.find((candidate) => candidate.id === clash.teamId)?.name ?? '';
  const freeTeam = findFreeTeam(teams, week, chosen);

  return (
    <Alert className="border-warning-border bg-warning-soft text-warning-soft-foreground">
      <TriangleAlert aria-hidden />
      <AlertTitle>
        {t(clash.opponent ? 'schedule.form.clash.title' : 'schedule.form.clash.byeTitle', { team })}
      </AlertTitle>
      <AlertDescription className="text-warning-soft-foreground">
        {clash.opponent && (
          <div>{t('schedule.form.clash.opponent', { opponent: clash.opponent.name })}</div>
        )}
        {state === 'DRAFT' && <div>{t('schedule.form.clash.canSave')}</div>}
        {freeTeam && (
          <>
            <div>
              {t('schedule.form.clash.pick', { date: formatPlayDate(week.playDate, 'weekday') })}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 text-foreground"
              onClick={() => {
                form.setValue(clash.side === 'home' ? 'homeTeamId' : 'awayTeamId', freeTeam.id, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                if (clash.side === 'home' && !form.getFieldState('venueId').isDirty) {
                  form.resetField('venueId', { defaultValue: freeTeam.venueId ?? '' });
                }
              }}
            >
              {t('schedule.form.clash.use', { team: freeTeam.name })}
            </Button>
          </>
        )}
      </AlertDescription>
    </Alert>
  );
};
