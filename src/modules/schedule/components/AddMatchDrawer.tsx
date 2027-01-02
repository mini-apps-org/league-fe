import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { ServerErrorAlert } from '@/shared/components/ServerErrorAlert';
import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError } from '@/shared/utils/errors';

import { useMatchOptions } from '../hooks/useMatchOptions';
import { useCreateMatch } from '../services/schedule.hook';
import type { DivisionSchedule, SessionSchedule } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';
import { getMatchSchema, getNewMatch, type MatchFormValues } from '../utils/match-form';
import type { ScheduleWeek } from '../utils/season-grid';
import { DrawerButtonRow } from './DrawerButtonRow';
import { MatchClashAlert } from './MatchClashAlert';
import { MatchFormFields } from './MatchFormFields';
import { MatchReasonFields } from './MatchReasonFields';

const FORM_ID = 'add-team-match-form';

interface AddMatchDrawerProps {
  division: SessionSchedule;
  schedule: DivisionSchedule;
  version: number;
  week: ScheduleWeek;
  onClose: () => void;
}

export const AddMatchDrawer = ({
  division,
  schedule,
  version,
  week,
  onClose,
}: AddMatchDrawerProps) => {
  const { t } = useTranslation();
  const options = useMatchOptions(schedule);
  const createMatch = useCreateMatch(schedule.division_id);
  const isPublished = schedule.state === 'PUBLISHED';
  const form = useForm<MatchFormValues>({
    resolver: zodResolver(getMatchSchema(null)),
    defaultValues: {
      date: week.playDate,
      time: division.start_time ?? '',
      homeTeamId: '',
      awayTeamId: '',
      venueId: '',
      captainsAgreed: false,
      reason: '',
    },
  });
  const date = useWatch({ control: form.control, name: 'date' });
  const isReasonError = createMatch.error?.code === ERROR_CODE.SCHEDULE_REASON_REQUIRED;

  const handleSubmit = form.handleSubmit(async (values) => {
    const reason = values.reason.trim();

    try {
      await createMatch.mutateAsync({
        version,
        ...getNewMatch(values, week),
        ...(isPublished ? { captains_agreed: values.captainsAgreed } : {}),
        ...(reason === '' ? {} : { reason }),
      });
      toast.success(t('schedule.form.added', { week: week.weekNo }));
      onClose();
    } catch (err) {
      if (isApiError(err) && err.code === ERROR_CODE.SCHEDULE_REASON_REQUIRED) {
        form.setError('reason', { message: 'reasonRequired' }, { shouldFocus: true });
      }
    }
  });

  return (
    <ResponsiveDrawer
      title={t('schedule.form.addTitle')}
      description={t('schedule.form.description', {
        name: division.division_name,
        week: week.weekNo,
      })}
      isBusy={createMatch.isPending}
      footer={
        <>
          <DrawerButtonRow>
            <Button variant="outline" disabled={createMatch.isPending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form={FORM_ID} disabled={createMatch.isPending}>
              {createMatch.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
              {t('schedule.form.add')}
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
          {createMatch.error && !isReasonError && (
            <ServerErrorAlert title={t('schedule.form.failed')} error={createMatch.error} />
          )}
          <MatchFormFields
            options={options}
            weekLabel={t('schedule.weeks.titleNoTime', {
              week: week.weekNo,
              date: formatPlayDate(week.playDate, 'weekday'),
            })}
            teamNotice={
              <MatchClashAlert
                teams={options.teams}
                week={week}
                matchId={null}
                state={schedule.state}
              />
            }
          />
          {isPublished && <MatchReasonFields isCaptainsShown={date !== week.playDate} />}
        </form>
      </FormProvider>
    </ResponsiveDrawer>
  );
};
