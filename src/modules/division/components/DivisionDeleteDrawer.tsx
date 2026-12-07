import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Info } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ConfirmDrawer } from '@/shared/components/ConfirmDrawer';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { messageFor } from '@/shared/utils/errors';

import { useDeleteDivision } from '../services/division.hook';
import type { Division } from '../services/division.type';

interface DivisionDeleteDrawerProps {
  division: Division;
  onClose: () => void;
  onDeleted: () => void;
}

// league-be deletes only an empty division, so one with teams gets the way out instead of a
// button that would fail.
export const DivisionDeleteDrawer = ({
  division,
  onClose,
  onDeleted,
}: DivisionDeleteDrawerProps) => {
  const { t } = useTranslation();
  const deleteDivision = useDeleteDivision();

  const handleConfirm = async () => {
    try {
      await deleteDivision.mutateAsync(division.id);
    } catch {
      return;
    }

    toast.success(t('divisions.delete.success', { name: division.name }));
    onDeleted();
  };

  if (division.team_count > 0) {
    return (
      <ResponsiveDrawer
        title={t('divisions.delete.hasTeamsTitle', { name: division.name })}
        footer={
          <Button variant="outline" onClick={onClose}>
            {t('divisions.delete.close')}
          </Button>
        }
        onClose={onClose}
      >
        <Alert>
          <Info aria-hidden />
          <AlertDescription>
            {t('divisions.delete.hasTeams', { count: division.team_count })}
          </AlertDescription>
        </Alert>
      </ResponsiveDrawer>
    );
  }

  return (
    <ConfirmDrawer
      title={t('divisions.delete.title', { name: division.name })}
      description={t('divisions.delete.description')}
      confirmLabel={t('divisions.delete.submit')}
      isPending={deleteDivision.isPending}
      errorMessage={deleteDivision.isError ? messageFor(deleteDivision.error) : undefined}
      onClose={onClose}
      onConfirm={async () => {
        await handleConfirm();
      }}
    />
  );
};
