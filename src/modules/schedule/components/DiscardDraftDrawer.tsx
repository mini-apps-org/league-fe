import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { ConfirmDrawer } from '@/shared/components/ConfirmDrawer';
import { messageFor } from '@/shared/utils/errors';

import { useDiscardDraft } from '../services/schedule.hook';
import type { SessionSchedule } from '../services/schedule.type';

interface DiscardDraftDrawerProps {
  division: SessionSchedule;
  version: number;
  onClose: () => void;
}

export const DiscardDraftDrawer = ({ division, version, onClose }: DiscardDraftDrawerProps) => {
  const { t } = useTranslation();
  const discardDraft = useDiscardDraft(division.division_id);

  const handleConfirm = async () => {
    try {
      await discardDraft.mutateAsync(version);
      toast.success(t('schedule.discard.success'));
      onClose();
    } catch {
      // Shown from the mutation's error below.
    }
  };

  return (
    <ConfirmDrawer
      title={t('schedule.discard.title', { name: division.division_name })}
      description={t('schedule.discard.body')}
      confirmLabel={t('schedule.discard.confirm')}
      isPending={discardDraft.isPending}
      errorMessage={discardDraft.isError ? messageFor(discardDraft.error) : undefined}
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  );
};
