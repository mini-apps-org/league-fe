import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { ResponsiveDrawer } from '@/components/league/ResponsiveDrawer';
import { PlayerFormFields } from '@/components/players/PlayerFormFields';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/hooks/usePermissions';
import { useUpdatePlayer } from '@/hooks/usePlayerMutations';
import { LoaderCircle } from '@/lib/icons';
import { getPlayerErrorMessage } from '@/lib/player-errors';
import { type PlayerFormValues, playerSchema } from '@/lib/player-schema';
import type { Player, UpdatePlayerInput } from '@/types/players';

const FORM_ID = 'edit-player-form';

interface EditPlayerDrawerProps {
  player: Player;
  onClose: () => void;
}

// Only what changed is sent, so a save without a skill-level change never needs
// player.change_skill_level.
const getChangedFields = (player: Player, values: PlayerFormValues): UpdatePlayerInput => {
  const changes: UpdatePlayerInput = {};
  const skillLevel = Number(values.skill_level);

  if (values.full_name !== player.full_name) {
    changes.full_name = values.full_name;
  }
  if (skillLevel !== player.skill_level) {
    changes.skill_level = skillLevel;
    changes.skill_level_reason =
      values.skill_level_reason === '' ? undefined : values.skill_level_reason;
  }
  if (values.is_paid !== player.is_paid) {
    changes.is_paid = values.is_paid;
  }

  return changes;
};

export const EditPlayerDrawer = ({ player, onClose }: EditPlayerDrawerProps) => {
  const { t } = useTranslation();
  const canChangeSkillLevel = useHasPermission('player.change_skill_level');
  const updatePlayer = useUpdatePlayer();
  const form = useForm<PlayerFormValues>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      full_name: player.full_name,
      member_id: player.member_id,
      skill_level: String(player.skill_level),
      skill_level_reason: '',
      is_paid: player.is_paid,
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    const changes = getChangedFields(player, values);

    if (Object.keys(changes).length === 0) {
      onClose();

      return;
    }

    try {
      await updatePlayer.mutateAsync({ playerId: player.id, input: changes });
      toast.success(t('players.edit.success', { name: values.full_name }));
      onClose();
    } catch {
      // Shown in the drawer's banner.
    }
  });

  return (
    <ResponsiveDrawer
      title={t('players.edit.title')}
      description={player.full_name}
      isBusy={updatePlayer.isPending}
      footer={
        <>
          <Button variant="outline" disabled={updatePlayer.isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={updatePlayer.isPending}>
            {updatePlayer.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('players.edit.submit')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <form
        id={FORM_ID}
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
      >
        {updatePlayer.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              {getPlayerErrorMessage(updatePlayer.error, 'update')}
            </AlertDescription>
          </Alert>
        )}
        <PlayerFormFields
          control={form.control}
          mode="edit"
          currentSkillLevel={player.skill_level}
          isSkillLevelLocked={!canChangeSkillLevel}
        />
      </form>
    </ResponsiveDrawer>
  );
};
