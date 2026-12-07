import { useId } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import type { DivisionFormValues } from '../utils/division-schema';
import { DivisionFieldError } from './DivisionFieldError';

type RosterFieldName = 'roster_min_players' | 'roster_max_players' | 'skill_level_cap';

const ROSTER_FIELDS = [
  'roster_min_players',
  'roster_max_players',
  'skill_level_cap',
] as const satisfies readonly RosterFieldName[];

const LABEL_KEY = {
  roster_min_players: 'divisions.form.rosterMin',
  roster_max_players: 'divisions.form.rosterMax',
  skill_level_cap: 'divisions.form.skillLevelCap',
} as const satisfies Record<RosterFieldName, string>;

// Three small numbers that read as one rule, so they share one error line.
export const DivisionRosterFields = () => {
  const { t } = useTranslation();
  const id = useId();
  const form = useFormContext<DivisionFormValues>();
  const { errors } = form.formState;
  const firstError = ROSTER_FIELDS.map((name) => errors[name]).find(Boolean);

  return (
    <FieldSet>
      <FieldLegend variant="label">{t('divisions.form.rosterRules')}</FieldLegend>
      <div className="grid grid-cols-3 gap-3">
        {ROSTER_FIELDS.map((name) => (
          <Controller
            key={name}
            control={form.control}
            name={name}
            render={({ field, fieldState }) => {
              return (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-${name}`}>{t(LABEL_KEY[name])}</FieldLabel>
                  <Input
                    {...field}
                    id={`${id}-${name}`}
                    inputMode="numeric"
                    className="tabular"
                    aria-invalid={fieldState.invalid}
                    aria-required
                  />
                </Field>
              );
            }}
          />
        ))}
      </div>
      <FieldDescription>{t('divisions.form.skillLevelCapHint')}</FieldDescription>
      <DivisionFieldError error={firstError} teamCount={0} />
    </FieldSet>
  );
};
