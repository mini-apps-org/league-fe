import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useFindPlayerByMemberId } from '@/modules/player';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import { useAddRosterPlayer } from '../services/roster.hook';
import type { Team } from '../services/team.type';
import { getTeamErrorMessage } from '../utils/team-errors';
import { addPlayerSchema, type AddPlayerValues } from '../utils/team-schema';
import { TeamTextField } from './TeamTextField';

const FORM_ID = 'add-player-form';

interface AddPlayerDrawerProps {
  team: Team;
  divisionId: string;
  onClose: () => void;
}

// The roster write takes the player's UUID, which no screen shows, so the member ID typed here is
// looked up first. A player already on an active roster in this division comes back as a 409.
export const AddPlayerDrawer = ({ team, divisionId, onClose }: AddPlayerDrawerProps) => {
  const { t } = useTranslation();
  const findPlayer = useFindPlayerByMemberId();
  const addPlayer = useAddRosterPlayer();
  const isBusy = findPlayer.isPending || addPlayer.isPending;
  const error = findPlayer.error ?? addPlayer.error;
  const form = useForm<AddPlayerValues>({
    resolver: zodResolver(addPlayerSchema),
    defaultValues: { member_id: '' },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    addPlayer.reset();

    try {
      const match = await findPlayer.mutateAsync(values.member_id);

      if (match === null) {
        form.setError('member_id', { message: 'memberNotFound' }, { shouldFocus: true });
        return;
      }

      const player = await addPlayer.mutateAsync({
        teamId: team.id,
        divisionId,
        playerId: match.id,
      });
      toast.success(t('teams.addPlayer.success', { name: player.full_name, team: team.name }));
      onClose();
    } catch {
      // Shown in the drawer's banner.
    }
  });

  return (
    <ResponsiveDrawer
      title={t('teams.addPlayer.title')}
      description={t('teams.addPlayer.description', { team: team.name })}
      isBusy={isBusy}
      footer={
        <>
          <Button variant="outline" disabled={isBusy} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isBusy}>
            {isBusy && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('teams.addPlayer.submit')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <form
        id={FORM_ID}
        noValidate
        className="flex flex-col gap-4"
        onSubmit={async (event) => {
          await handleSubmit(event);
        }}
      >
        {error !== null && (
          <Alert variant="destructive">
            <AlertDescription>{getTeamErrorMessage(error, 'addPlayer')}</AlertDescription>
          </Alert>
        )}
        <TeamTextField
          control={form.control}
          name="member_id"
          label={t('teams.addPlayer.memberId')}
          description={t('teams.addPlayer.memberIdHint')}
          isRequired
        />
      </form>
    </ResponsiveDrawer>
  );
};
