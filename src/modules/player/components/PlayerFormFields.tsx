import type { FieldError as FormFieldError } from 'react-hook-form';
import { type Control, Controller, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

import { SKILL_LEVELS } from '../utils/player-filters';
import { isPlayerFormError, type PlayerFormValues } from '../utils/player-schema';

type TextFieldName = 'full_name' | 'member_id' | 'skill_level_reason';

interface PlayerFormFieldsProps {
  control: Control<PlayerFormValues>;
  mode: 'create' | 'edit';
  // The level the player has now, so the reason shows only once it changes. Edit only.
  currentSkillLevel?: number;
  // Without player.change_skill_level the level is shown but can't change.
  isSkillLevelLocked: boolean;
}

const fieldId = (name: keyof PlayerFormValues): string => {
  return `player-${name}`;
};

interface PlayerFieldErrorProps {
  error: FormFieldError | undefined;
}

// Translates a Players form's Zod message id where it is shown.
const PlayerFieldError = ({ error }: PlayerFieldErrorProps) => {
  const { t } = useTranslation();
  const message = error?.message;

  if (!isPlayerFormError(message)) {
    return null;
  }

  return <FieldError>{t(`players.form.errors.${message}`)}</FieldError>;
};

interface PlayerTextFieldProps {
  control: Control<PlayerFormValues>;
  name: TextFieldName;
  label: string;
  description?: string;
  isRequired?: boolean;
}

const PlayerTextField = ({
  control,
  name,
  label,
  description,
  isRequired = false,
}: PlayerTextFieldProps) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={fieldId(name)}>
              {label}
              {isRequired && <span aria-hidden>{' *'}</span>}
            </FieldLabel>
            <Input
              {...field}
              id={fieldId(name)}
              aria-invalid={fieldState.invalid}
              aria-required={isRequired}
            />
            {description !== undefined && <FieldDescription>{description}</FieldDescription>}
            <PlayerFieldError error={fieldState.error} />
          </Field>
        );
      }}
    />
  );
};

export const PlayerFormFields = ({
  control,
  mode,
  currentSkillLevel,
  isSkillLevelLocked,
}: PlayerFormFieldsProps) => {
  const { t } = useTranslation();
  const skillLevel = useWatch({ control, name: 'skill_level' });
  const isSkillLevelChanged =
    mode === 'edit' && currentSkillLevel !== undefined && skillLevel !== String(currentSkillLevel);

  const getSkillLevelDescription = (): string | undefined => {
    if (isSkillLevelLocked) {
      return t('players.form.skillLevelLocked');
    }

    return mode === 'edit' ? t('players.form.skillLevelNote') : undefined;
  };

  const skillLevelDescription = getSkillLevelDescription();

  return (
    <FieldGroup>
      <PlayerTextField
        control={control}
        name="full_name"
        label={t('players.form.fullName')}
        isRequired
      />
      <Controller
        control={control}
        name="skill_level"
        render={({ field, fieldState }) => {
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={fieldId('skill_level')}>
                {t('players.form.skillLevel')}
                <span aria-hidden>{' *'}</span>
              </FieldLabel>
              <Select
                name={field.name}
                value={field.value}
                disabled={isSkillLevelLocked}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id={fieldId('skill_level')}
                  ref={field.ref}
                  className="w-full"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SKILL_LEVELS.map((level) => (
                    <SelectItem key={level} value={String(level)}>
                      {t('players.filters.skillValue', { level })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {skillLevelDescription !== undefined && (
                <FieldDescription>{skillLevelDescription}</FieldDescription>
              )}
              <PlayerFieldError error={fieldState.error} />
            </Field>
          );
        }}
      />
      {isSkillLevelChanged && (
        <PlayerTextField
          control={control}
          name="skill_level_reason"
          label={t('players.form.skillLevelReason')}
        />
      )}
      <Controller
        control={control}
        name="is_paid"
        render={({ field }) => {
          return (
            <Field orientation="horizontal">
              <FieldLabel htmlFor={fieldId('is_paid')}>{t('players.form.isPaid')}</FieldLabel>
              <Switch
                id={fieldId('is_paid')}
                name={field.name}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </Field>
          );
        }}
      />
    </FieldGroup>
  );
};
