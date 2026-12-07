import { useId } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Field, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { DIVISION_STATUSES } from '../utils/division-filters';
import type { DivisionFormValues } from '../utils/division-schema';

// Edit only: a new division always starts as a draft.
export const DivisionStatusField = () => {
  const { t } = useTranslation();
  const id = useId();
  const form = useFormContext<DivisionFormValues>();

  return (
    <Controller
      control={form.control}
      name="status"
      render={({ field }) => {
        return (
          <Field>
            <FieldLabel htmlFor={id}>{t('divisions.form.status')}</FieldLabel>
            <Select
              name={field.name}
              value={field.value}
              onValueChange={(value) => {
                const status = DIVISION_STATUSES.find((candidate) => candidate === value);

                if (status !== undefined) {
                  field.onChange(status);
                }
              }}
            >
              <SelectTrigger id={id} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIVISION_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`divisions.status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        );
      }}
    />
  );
};
