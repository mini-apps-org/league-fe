import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';

import { Textarea } from '@/components/ui/textarea';

import { MAX_REASON_LENGTH } from '../utils/match-form';

interface ReasonInputProps {
  id: string;
  ref?: Ref<HTMLTextAreaElement>;
  value: string;
  isInvalid?: boolean;
  onChange: (reason: string) => void;
  onBlur?: () => void;
}

export const ReasonInput = ({
  id,
  ref,
  value,
  isInvalid = false,
  onChange,
  onBlur,
}: ReasonInputProps) => {
  const { t } = useTranslation();

  return (
    <Textarea
      id={id}
      ref={ref}
      value={value}
      maxLength={MAX_REASON_LENGTH}
      placeholder={t('schedule.form.reasonPlaceholder')}
      aria-invalid={isInvalid}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      onBlur={onBlur}
    />
  );
};
