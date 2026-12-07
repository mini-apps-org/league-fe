import { useFormState } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { TriangleAlert } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import type { DivisionFormValues } from '../utils/division-schema';

interface DivisionFormErrorSummaryProps {
  // Already translated: "The division wasn't created." or "The changes weren't saved."
  outcome: string;
}

// "Fix 2 fields to continue" above the form, counting the fields with an error after a submit.
export const DivisionFormErrorSummary = ({ outcome }: DivisionFormErrorSummaryProps) => {
  const { t } = useTranslation();
  const { errors, isSubmitted } = useFormState<DivisionFormValues>();
  const count = Object.keys(errors).length;

  if (!isSubmitted || count === 0) {
    return null;
  }

  return (
    <Alert variant="destructive">
      <TriangleAlert aria-hidden />
      <AlertTitle>{t('divisions.form.summary', { count })}</AlertTitle>
      <AlertDescription>{outcome}</AlertDescription>
    </Alert>
  );
};
