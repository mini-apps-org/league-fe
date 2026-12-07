import { useId } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Field, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { DIVISION_FORMATS } from '../utils/division-filters';
import type { NightCounts } from '../utils/division-nights';
import type { DivisionFormValues } from '../utils/division-schema';
import { DivisionFieldError } from './DivisionFieldError';
import { DivisionNightField } from './DivisionNightField';
import { DivisionRosterFields } from './DivisionRosterFields';
import { DivisionSessionField } from './DivisionSessionField';

interface DivisionFormFieldsProps {
  sessionId: string;
  sessionName: string;
  nightCounts: NightCounts;
  // The division's teams today, 0 for a new one.
  teamCount: number;
  formatHint?: string;
}

// The fields New division and Edit settings share. Mounted inside a FormProvider.
export const DivisionFormFields = ({
  sessionId,
  sessionName,
  nightCounts,
  teamCount,
  formatHint,
}: DivisionFormFieldsProps) => {
  const { t } = useTranslation();
  const id = useId();
  const form = useFormContext<DivisionFormValues>();

  return (
    <FieldGroup>
      <DivisionSessionField sessionId={sessionId} sessionName={sessionName} />

      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => {
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-name`}>
                {t('divisions.form.name')} <span aria-hidden>{'*'}</span>
              </FieldLabel>
              <Input
                {...field}
                id={`${id}-name`}
                placeholder={t('divisions.form.namePlaceholder')}
                aria-invalid={fieldState.invalid}
                aria-required
              />
              <FieldDescription>{t('divisions.form.nameHint')}</FieldDescription>
              <DivisionFieldError error={fieldState.error} teamCount={teamCount} />
            </Field>
          );
        }}
      />

      <Controller
        control={form.control}
        name="format"
        render={({ field, fieldState }) => {
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldTitle id={`${id}-format`}>{t('divisions.form.format')}</FieldTitle>
              <ToggleGroup
                type="single"
                variant="outline"
                size="lg"
                className="w-full"
                aria-labelledby={`${id}-format`}
                value={field.value}
                onValueChange={(value) => {
                  if (value !== '') {
                    field.onChange(value);
                  }
                }}
              >
                {DIVISION_FORMATS.map((format) => (
                  <ToggleGroupItem
                    key={format}
                    value={format}
                    className="flex-1 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    {t(`divisions.format.${format}`)}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {formatHint !== undefined && <FieldDescription>{formatHint}</FieldDescription>}
              <DivisionFieldError error={fieldState.error} teamCount={teamCount} />
            </Field>
          );
        }}
      />

      <DivisionNightField nightCounts={nightCounts} />

      <div className="grid grid-cols-2 gap-3">
        <Controller
          control={form.control}
          name="start_time"
          render={({ field, fieldState }) => {
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`${id}-start`}>{t('divisions.form.startTime')}</FieldLabel>
                <Input
                  {...field}
                  id={`${id}-start`}
                  type="time"
                  className="tabular"
                  aria-invalid={fieldState.invalid}
                />
                <DivisionFieldError error={fieldState.error} teamCount={teamCount} />
              </Field>
            );
          }}
        />
        <Controller
          control={form.control}
          name="max_teams"
          render={({ field, fieldState }) => {
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`${id}-max-teams`}>{t('divisions.form.maxTeams')}</FieldLabel>
                <Input
                  {...field}
                  id={`${id}-max-teams`}
                  inputMode="numeric"
                  className="tabular"
                  aria-invalid={fieldState.invalid}
                />
                {!fieldState.invalid && (
                  <FieldDescription>{t('divisions.form.maxTeamsHint')}</FieldDescription>
                )}
                <DivisionFieldError error={fieldState.error} teamCount={teamCount} />
              </Field>
            );
          }}
        />
      </div>

      <DivisionRosterFields />
    </FieldGroup>
  );
};
