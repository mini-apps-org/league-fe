import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { ResponsiveDrawer } from '@/components/league/ResponsiveDrawer';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useConfirmRoster } from '@/hooks/useTeamMutations';
import { LoaderCircle } from '@/lib/icons';
import { getConfirmRosterErrorMessage } from '@/lib/team-errors';
import type { Team } from '@/types/teams';

interface ConfirmRosterDrawerProps {
  team: Team;
  divisionId: string;
  onClose: () => void;
}

const ROSTER_RULES = ['count', 'skill', 'paid'] as const;

// league-be serves no division's limits, so the drawer names the rules it checks and leaves
// the numbers to the server's answer.
export const ConfirmRosterDrawer = ({ team, divisionId, onClose }: ConfirmRosterDrawerProps) => {
  const { t } = useTranslation();
  const confirmRoster = useConfirmRoster();

  const handleConfirm = async () => {
    try {
      await confirmRoster.mutateAsync({ teamId: team.id, divisionId });
      toast.success(t('teams.confirmRoster.success'));
      onClose();
    } catch {
      // Shown in the drawer.
    }
  };

  return (
    <ResponsiveDrawer
      title={t('teams.confirmRoster.title')}
      description={team.name}
      isBusy={confirmRoster.isPending}
      footer={
        <>
          <Button variant="outline" disabled={confirmRoster.isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            disabled={confirmRoster.isPending}
            onClick={() => {
              void handleConfirm();
            }}
          >
            {confirmRoster.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('teams.confirmRoster.submit')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-4 text-sm">
        <p>{t('teams.confirmRoster.rulesIntro')}</p>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {ROSTER_RULES.map((rule) => (
            <li key={rule}>{t(`teams.confirmRoster.rules.${rule}`)}</li>
          ))}
        </ul>
        <p className="text-muted-foreground">{t('teams.confirmRoster.afterNote')}</p>
        {confirmRoster.isError && (
          <Alert variant="destructive">
            <AlertDescription>{getConfirmRosterErrorMessage(confirmRoster.error)}</AlertDescription>
          </Alert>
        )}
      </div>
    </ResponsiveDrawer>
  );
};
