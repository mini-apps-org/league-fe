import type { FieldError as FormFieldError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { FieldError } from '@/components/ui/field';

import { isDivisionFormError } from '../utils/division-schema';

interface DivisionFieldErrorProps {
  error: FormFieldError | undefined;
  // The division's teams today, named by the team limit's error.
  teamCount: number;
}

// Translates a Division form's Zod message id where it is shown.
export const DivisionFieldError = ({ error, teamCount }: DivisionFieldErrorProps) => {
  const { t } = useTranslation();
  const message = error?.message;

  if (!isDivisionFormError(message)) {
    return null;
  }

  return <FieldError>{t(`divisions.form.errors.${message}`, { count: teamCount })}</FieldError>;
};
