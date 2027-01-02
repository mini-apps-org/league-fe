import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle, Lock } from '@/components/icons';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { ServerErrorAlert } from '@/shared/components/ServerErrorAlert';
import { useIsMobile } from '@/shared/hooks/useMobile';
import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, isNotFoundError, messageFor } from '@/shared/utils/errors';

import { useMatchChangeChecks } from '../hooks/useMatchChangeChecks';
import { useMatchOptions } from '../hooks/useMatchOptions';
import { useUpdateMatch } from '../services/schedule.hook';
import type {
  DivisionSchedule,
  ScheduleMatch,
  SessionSchedule,
  UpdateMatchInput,
} from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import {
  getMatchChange,
  getMatchFormValues,
  getMatchSchema,
  type MatchFormValues,
} from '../utils/match-form';
import type { ScheduleWeek } from '../utils/season-grid';
import { DrawerButtonRow } from './DrawerButtonRow';
import { MatchChecksPanel } from './MatchChecksPanel';
import { MatchClashAlert } from './MatchClashAlert';
import { MatchFormFields } from './MatchFormFields';
import { MatchReasonFields } from './MatchReasonFields';

const FORM_ID = 'edit-team-match-form';

interface EditMatchDrawerProps {
  division: SessionSchedule;
  schedule: DivisionSchedule;
  version: number;
  week: ScheduleWeek;
  match: ScheduleMatch;
  onDelete: () => void;
  onClose: () => void;
}

export const EditMatchDrawer = ({
  division,
  schedule,
  version,
  week,
  match,
  onDelete,
  onClose,
}: EditMatchDrawerProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canDelete = useHasPermission('schedule.delete');
  const options = useMatchOptions(schedule);
  const key = { divisionId: schedule.division_id, matchId: match.id };
  const updateMatch = useUpdateMatch(key);
  const isPublished = schedule.state === 'PUBLISHED';
  const schema = getMatchSchema(isPublished ? match : null);
  const form = useForm<MatchFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getMatchFormValues(match, schedule.timezone),
  });
  const values = { ...form.getValues(), ...useWatch({ control: form.control }) };
  const change = getMatchChange(match, values, schedule.timezone);
  const isChanged = Object.keys(change).length > 0;
  const isDateChanged = change.scheduled_date !== undefined;

  // The reason isn't part of the question, so typing it doesn't ask again.
  const isCheckable =
    isPublished && isChanged && schema.safeParse({ ...values, reason: '' }).success;
  const { checks, error, isChecking } = useMatchChangeChecks(
    key,
    isCheckable
      ? {
          version,
          ...change,
          ...(isDateChanged ? { captains_agreed: values.captainsAgreed } : {}),
        }
      : null,
  );
  const isBlocked = isPublished && (isChecking || (checks?.blocks.length ?? 0) > 0);

  const getInput = (submitted: MatchFormValues): UpdateMatchInput => {
    const input = { version, ...getMatchChange(match, submitted, schedule.timezone) };

    if (!isPublished) {
      return input;
    }

    const reason = submitted.reason.trim();

    return {
      ...input,
      ...(isDateChanged ? { captains_agreed: submitted.captainsAgreed } : {}),
      ...(reason === '' ? {} : { reason }),
    };
  };

  const handleError = (err: unknown) => {
    if (isApiError(err) && err.code === ERROR_CODE.SCHEDULE_REASON_REQUIRED) {
      form.setError('reason', { message: 'reasonRequired' }, { shouldFocus: true });

      return;
    }

    if (isNotFoundError(err)) {
      toast.error(messageFor(err));
      onClose();
    }
  };

  const handleSubmit = form.handleSubmit(async (submitted) => {
    if (isPublished && (checks?.warnings.length ?? 0) > 0 && submitted.reason.trim() === '') {
      form.setError('reason', { message: 'reasonRequired' }, { shouldFocus: true });

      return;
    }

    try {
      await updateMatch.mutateAsync(getInput(submitted));
      toast.success(t('schedule.form.saved'));
      onClose();
    } catch (err) {
      handleError(err);
    }
  });

  const isReasonError = updateMatch.error?.code === ERROR_CODE.SCHEDULE_REASON_REQUIRED;

  const deleteButton = canDelete && !match.is_locked && (
    <Button
      type="button"
      variant="destructive"
      className="md:mr-auto"
      disabled={updateMatch.isPending}
      onClick={onDelete}
    >
      {t('schedule.form.delete')}
    </Button>
  );

  return (
    <ResponsiveDrawer
      title={t('schedule.form.editTitle')}
      description={t('schedule.form.description', {
        name: division.division_name,
        week: match.week_no,
      })}
      isBusy={updateMatch.isPending}
      footer={
        <>
          {!isMobile && deleteButton}
          <DrawerButtonRow>
            <Button variant="outline" disabled={updateMatch.isPending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              disabled={updateMatch.isPending || !isChanged || isBlocked || match.is_locked}
            >
              {updateMatch.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
              {t('schedule.form.save')}
            </Button>
          </DrawerButtonRow>
        </>
      }
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          id={FORM_ID}
          noValidate
          className="flex flex-col gap-4"
          onSubmit={async (event) => {
            await handleSubmit(event);
          }}
        >
          {match.is_locked && (
            <Alert>
              <Lock aria-hidden />
              <AlertTitle>{t('schedule.form.started')}</AlertTitle>
            </Alert>
          )}
          {updateMatch.error && !isReasonError && !match.is_locked && (
            <ServerErrorAlert title={t('schedule.form.failed')} error={updateMatch.error} />
          )}
          <MatchFormFields
            options={options}
            weekLabel={t('schedule.weeks.titleNoTime', {
              week: week.weekNo,
              date: formatPlayDate(week.playDate, 'weekday'),
            })}
            teamNotice={
              // A published change swaps the two teams instead, which the checks show.
              isPublished ? undefined : (
                <MatchClashAlert
                  teams={options.teams}
                  week={week}
                  matchId={match.id}
                  state={schedule.state}
                />
              )
            }
          />
          {isPublished && isChanged && (
            <>
              <MatchChecksPanel checks={checks} error={error} isChecking={isChecking} />
              <MatchReasonFields isCaptainsShown={isDateChanged} />
            </>
          )}
          {isMobile && deleteButton}
        </form>
      </FormProvider>
    </ResponsiveDrawer>
  );
};
