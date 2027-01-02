import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle, TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useHasPermission } from '@/modules/auth';
import type { PlayDay } from '@/modules/division';
import type { Session } from '@/modules/session';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { ServerErrorAlert } from '@/shared/components/ServerErrorAlert';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { useGenerateForm } from '../hooks/useGenerateForm';
import type {
  DivisionNoPlayDate,
  DivisionSchedule,
  SessionSchedule,
} from '../services/schedule.type';
import { DivisionNoPlayField } from './DivisionNoPlayField';
import { DrawerButtonRow } from './DrawerButtonRow';
import { SeasonPreview } from './SeasonPreview';

interface GenerateScheduleFormProps {
  session: Session;
  division: SessionSchedule;
  playDay: PlayDay;
  schedule: DivisionSchedule;
  storedDates: DivisionNoPlayDate[];
  onDiscard: () => void;
  onClose: () => void;
}

export const GenerateScheduleForm = ({
  session,
  division,
  playDay,
  schedule,
  storedDates,
  onDiscard,
  onClose,
}: GenerateScheduleFormProps) => {
  const { t } = useTranslation();
  const id = useId();
  const isMobile = useIsMobile();
  const canDiscard = useHasPermission('schedule.delete');
  const isDraft = schedule.state === 'DRAFT';
  const form = useGenerateForm({
    session,
    playDay,
    schedule,
    storedDates,
    onSuccess: (generated) => {
      toast.success(
        t('schedule.generate.success', {
          matches: generated.matches.length,
          weeks: generated.night_count,
        }),
      );
      onClose();
    },
  });
  const { plan, isPending } = form;
  const fittingCount = plan.fittingDates.length;
  // An untouched default can be wrong too, such as a draft whose session got shorter.
  const firstNightError = plan.firstNightError;
  const isPlanValid = firstNightError === null && plan.nightCountError === null;

  const discardButton = isDraft && canDiscard && (
    <Button variant="destructive" className="md:mr-auto" disabled={isPending} onClick={onDiscard}>
      {t('schedule.generate.discard')}
    </Button>
  );

  return (
    <ResponsiveDrawer
      title={t(isDraft ? 'schedule.generate.settingsTitle' : 'schedule.generate.title')}
      description={t('schedule.generate.description', {
        name: division.division_name,
        count: division.team_count,
      })}
      isBusy={isPending}
      footer={
        <>
          {!isMobile && discardButton}
          <DrawerButtonRow>
            <Button variant="outline" disabled={isPending} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button disabled={isPending} onClick={form.submit}>
              {isPending && <LoaderCircle className="animate-spin" aria-hidden />}
              {t(isDraft ? 'schedule.generate.resubmit' : 'schedule.generate.submit')}
            </Button>
          </DrawerButtonRow>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {form.noPlayError && (
          <ServerErrorAlert title={t('schedule.generate.noPlayFailed')} error={form.noPlayError} />
        )}
        {form.generateError && (
          <ServerErrorAlert
            title={t(
              form.isNoPlaySaved ? 'schedule.generate.noPlaySaved' : 'schedule.generate.failed',
            )}
            error={form.generateError}
          />
        )}
        {isDraft && (
          <Alert className="border-warning-border bg-warning-soft text-warning-soft-foreground">
            <TriangleAlert aria-hidden />
            <AlertTitle>{t('schedule.generate.replaceTitle')}</AlertTitle>
            <AlertDescription className="text-warning-soft-foreground">
              {t('schedule.generate.replaceBody')}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[minmax(0,1fr)_8.75rem] gap-3">
            <Field data-invalid={firstNightError !== null}>
              <FieldLabel htmlFor={`${id}-first`}>{t('schedule.generate.firstNight')}</FieldLabel>
              <Input
                id={`${id}-first`}
                type="date"
                className="tabular"
                min={session.starts_on}
                max={session.ends_on}
                value={plan.firstPlayDate}
                disabled={isPending}
                aria-invalid={firstNightError !== null}
                aria-describedby={`${id}-first-message`}
                onChange={(event) => {
                  form.setFirstPlayDate(event.target.value);
                }}
              />
            </Field>
            <Field data-invalid={plan.nightCountError !== null}>
              <FieldLabel htmlFor={`${id}-nights`}>{t('schedule.generate.nights')}</FieldLabel>
              <Input
                id={`${id}-nights`}
                inputMode="numeric"
                className="tabular"
                value={plan.nightCount}
                disabled={isPending}
                aria-invalid={plan.nightCountError !== null}
                aria-describedby={`${id}-nights-message`}
                onChange={(event) => {
                  form.setNightCount(event.target.value.trim());
                }}
              />
            </Field>
          </div>
          <div id={`${id}-first-message`} className="empty:hidden">
            {firstNightError !== null && (
              <FieldError>
                {t(`schedule.generate.errors.${firstNightError}`, {
                  day: t(`common.weekday.${playDay}`),
                })}
              </FieldError>
            )}
          </div>
          <div id={`${id}-nights-message`} className="empty:hidden">
            {plan.nightCountError !== null && (
              <FieldError>
                {t(`schedule.generate.errors.${plan.nightCountError}`, { count: fittingCount })}
              </FieldError>
            )}
            {plan.nightCountError === null && fittingCount > 0 && (
              <FieldDescription>
                {t('schedule.generate.nightsHint', { count: fittingCount })}
              </FieldDescription>
            )}
          </div>
        </div>

        <DivisionNoPlayField
          dates={form.dates}
          dateDraft={form.dateDraft}
          period={form.period}
          playDay={playDay}
          isDisabled={isPending}
          onChange={form.setDates}
          onAdd={form.addTypedDate}
        />

        {isPlanValid && (
          <SeasonPreview
            teamCount={division.team_count}
            nightCount={Number(plan.nightCount)}
            fittingDates={plan.fittingDates}
          />
        )}
        {isDraft && (
          <Button
            variant="outline"
            className="self-start"
            disabled={isPending || !isPlanValid}
            onClick={form.submitNewArrangement}
          >
            {t('schedule.generate.another')}
          </Button>
        )}
        <p className="text-body-sm text-muted-foreground">{t('schedule.generate.note')}</p>
        {isMobile && discardButton}
      </div>
    </ResponsiveDrawer>
  );
};
