import { type ReactNode, useId } from 'react';
import { Controller, type FieldError as FormFieldError, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ArrowUpDown } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { LookupSelect } from '@/shared/components/LookupSelect';

import type { MatchOptions } from '../hooks/useMatchOptions';
import { isMatchFormError, type MatchFormValues } from '../utils/match-form';

interface MatchFormFieldsProps {
  options: MatchOptions;
  weekLabel: string;
  // Under the teams, such as a team that already plays that week.
  teamNotice?: ReactNode;
}

export const MatchFormFields = ({ options, weekLabel, teamNotice }: MatchFormFieldsProps) => {
  const { t } = useTranslation();
  const id = useId();
  const form = useFormContext<MatchFormValues>();
  const status = options.isPending ? 'pending' : 'success';

  const getHomeVenueId = (teamId: string): string => {
    return options.teams.find((team) => team.id === teamId)?.venueId ?? '';
  };

  const renderError = (error: FormFieldError | undefined) => {
    return isMatchFormError(error?.message) ? (
      <FieldError>{t(`schedule.form.errors.${error.message}`)}</FieldError>
    ) : null;
  };

  // The match is played at the home team's venue until the admin picks another.
  const followHomeVenue = (homeTeamId: string) => {
    if (!form.getFieldState('venueId').isDirty) {
      form.resetField('venueId', { defaultValue: getHomeVenueId(homeTeamId) });
    }
  };

  const handleSwap = () => {
    const { homeTeamId, awayTeamId } = form.getValues();
    form.setValue('homeTeamId', awayTeamId, { shouldDirty: true });
    form.setValue('awayTeamId', homeTeamId, { shouldDirty: true, shouldValidate: true });
    followHomeVenue(awayTeamId);
  };

  const renderStartField = (name: 'date' | 'time') => {
    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-${name}`}>{t(`schedule.form.${name}`)}</FieldLabel>
            <Input
              {...field}
              id={`${id}-${name}`}
              type={name}
              className="tabular"
              aria-invalid={fieldState.invalid}
              aria-required
            />
            {renderError(fieldState.error)}
          </Field>
        )}
      />
    );
  };

  const renderTeamField = (name: 'homeTeamId' | 'awayTeamId') => {
    const label = t(name === 'homeTeamId' ? 'schedule.form.homeTeam' : 'schedule.form.awayTeam');

    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-${name}`}>{label}</FieldLabel>
            <LookupSelect
              id={`${id}-${name}`}
              ref={field.ref}
              value={field.value}
              groups={[
                {
                  id: 'teams',
                  options: options.teams.map((team) => {
                    return {
                      value: team.id,
                      label: t('schedule.form.teamOption', { code: team.code, name: team.name }),
                    };
                  }),
                },
              ]}
              status={status}
              placeholder={t('schedule.form.teamPlaceholder')}
              emptyLabel={t('schedule.form.noTeams')}
              isRequired
              isInvalid={fieldState.invalid}
              fallback={null}
              onValueChange={async (teamId) => {
                field.onChange(teamId);
                if (name === 'homeTeamId') {
                  followHomeVenue(teamId);
                }
                // Either team can solve an error about the pair.
                if (form.formState.isSubmitted) {
                  await form.trigger(['homeTeamId', 'awayTeamId']);
                }
              }}
            />
            {renderError(fieldState.error)}
          </Field>
        )}
      />
    );
  };

  return (
    <FieldGroup>
      <Field>
        <FieldTitle>{t('schedule.form.week')}</FieldTitle>
        <p className="font-medium">{weekLabel}</p>
        <FieldDescription>{t('schedule.form.weekHint')}</FieldDescription>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        {renderStartField('date')}
        {renderStartField('time')}
      </div>
      {renderTeamField('homeTeamId')}
      <Button
        type="button"
        variant="secondary"
        className="self-center rounded-full text-primary-text"
        onClick={handleSwap}
      >
        <ArrowUpDown aria-hidden />
        {t('schedule.form.swap')}
      </Button>
      {renderTeamField('awayTeamId')}
      {teamNotice}
      <Controller
        name="venueId"
        control={form.control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={`${id}-venue`}>{t('schedule.form.venue')}</FieldLabel>
            <LookupSelect
              id={`${id}-venue`}
              ref={field.ref}
              value={field.value}
              groups={[
                {
                  id: 'venues',
                  options: options.venues.map((venue) => {
                    return { value: venue.id, label: venue.name };
                  }),
                },
              ]}
              status={status}
              placeholder={t('teams.lookup.venuePlaceholder')}
              emptyLabel={t('schedule.match.noVenue')}
              fallback={null}
              onValueChange={field.onChange}
            />
          </Field>
        )}
      />
    </FieldGroup>
  );
};
