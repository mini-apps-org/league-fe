import { useId } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';

import { isMatchFormError, type MatchFormValues } from '../utils/match-form';
import { ReasonInput } from './ReasonInput';

interface MatchReasonFieldsProps {
  // Only a moved date needs the captains.
  isCaptainsShown: boolean;
}

export const MatchReasonFields = ({ isCaptainsShown }: MatchReasonFieldsProps) => {
  const { t } = useTranslation();
  const id = useId();
  const form = useFormContext<MatchFormValues>();

  return (
    <>
      {isCaptainsShown && (
        <Controller
          name="captainsAgreed"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                id={`${id}-captains`}
                ref={field.ref}
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked === true);
                }}
              />
              <FieldLabel htmlFor={`${id}-captains`}>
                {t('schedule.form.captainsAgreed')}
              </FieldLabel>
            </Field>
          )}
        />
      )}
      <Controller
        name="reason"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-reason`}>{t('schedule.form.reason')}</FieldLabel>
            <ReasonInput {...field} id={`${id}-reason`} isInvalid={fieldState.invalid} />
            {isMatchFormError(fieldState.error?.message) ? (
              <FieldError>{t(`schedule.form.errors.${fieldState.error.message}`)}</FieldError>
            ) : (
              <FieldDescription>{t('schedule.form.reasonHint')}</FieldDescription>
            )}
          </Field>
        )}
      />
    </>
  );
};
