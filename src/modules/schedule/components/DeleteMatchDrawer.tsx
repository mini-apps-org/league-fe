import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { ConfirmDrawer } from '@/shared/components/ConfirmDrawer';
import { isNotFoundError, messageFor } from '@/shared/utils/errors';

import { useDeleteMatch } from '../services/schedule.hook';
import type { DivisionSchedule, ScheduleMatch } from '../services/schedule.type';
import { MIN_REASON_LENGTH } from '../utils/match-form';
import { ReasonInput } from './ReasonInput';

interface DeleteMatchDrawerProps {
  schedule: DivisionSchedule;
  version: number;
  match: ScheduleMatch;
  onClose: () => void;
}

export const DeleteMatchDrawer = ({
  schedule,
  version,
  match,
  onClose,
}: DeleteMatchDrawerProps) => {
  const { t } = useTranslation();
  const id = useId();
  const deleteMatch = useDeleteMatch({ divisionId: schedule.division_id, matchId: match.id });
  const [reason, setReason] = useState('');
  const isPublished = schedule.state === 'PUBLISHED';
  const trimmedReason = reason.trim();

  const handleConfirm = async () => {
    try {
      await deleteMatch.mutateAsync(isPublished ? { version, reason: trimmedReason } : { version });
      toast.success(t('schedule.form.deleteConfirm.success'));
      onClose();
    } catch (err) {
      if (isNotFoundError(err)) {
        toast.error(messageFor(err));
        onClose();
      }
    }
  };

  return (
    <ConfirmDrawer
      title={t('schedule.form.deleteConfirm.title')}
      description={t('schedule.form.deleteConfirm.body', {
        home: match.home_team.name,
        away: match.away_team.name,
        week: match.week_no,
      })}
      confirmLabel={t('schedule.form.delete')}
      isPending={deleteMatch.isPending}
      isConfirmDisabled={isPublished && trimmedReason.length < MIN_REASON_LENGTH}
      errorMessage={deleteMatch.isError ? messageFor(deleteMatch.error) : undefined}
      onConfirm={handleConfirm}
      onClose={onClose}
    >
      {isPublished && (
        <Field>
          <FieldLabel htmlFor={`${id}-reason`}>{t('schedule.form.reason')}</FieldLabel>
          <ReasonInput id={`${id}-reason`} value={reason} onChange={setReason} />
          <FieldDescription>{t('schedule.form.reasonHint')}</FieldDescription>
        </Field>
      )}
    </ConfirmDrawer>
  );
};
