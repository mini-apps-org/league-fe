import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { ResponsiveDrawer } from '@/components/league/ResponsiveDrawer';
import { PlayerFormFields } from '@/components/players/PlayerFormFields';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useCreatePlayer } from '@/hooks/usePlayerMutations';
import { LoaderCircle } from '@/lib/icons';
import { getPlayerErrorMessage } from '@/lib/player-errors';
import { getPlayerPath } from '@/lib/player-paths';
import { type PlayerFormValues, playerSchema } from '@/lib/player-schema';

const FORM_ID = 'create-player-form';

// players.skill_level's column default.
const DEFAULT_SKILL_LEVEL = '3';

interface CreatePlayerDrawerProps {
  onClose: () => void;
}

// A new player opens on their profile, where Add to team puts them on a roster.
export const CreatePlayerDrawer = ({ onClose }: CreatePlayerDrawerProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createPlayer = useCreatePlayer();
  const form = useForm<PlayerFormValues>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      full_name: '',
      skill_level: DEFAULT_SKILL_LEVEL,
      skill_level_reason: '',
      is_paid: false,
    },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const player = await createPlayer.mutateAsync({
        full_name: values.full_name,
        skill_level: Number(values.skill_level),
        is_paid: values.is_paid,
      });
      toast.success(t('players.create.success', { name: player.full_name }));
      onClose();
      void navigate(getPlayerPath(player.id));
    } catch {
      // Shown in the drawer's banner.
    }
  });

  return (
    <ResponsiveDrawer
      title={t('players.create.title')}
      description={t('players.create.description')}
      isBusy={createPlayer.isPending}
      footer={
        <>
          <Button variant="outline" disabled={createPlayer.isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={createPlayer.isPending}>
            {createPlayer.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('players.create.submit')}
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
        {createPlayer.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              {getPlayerErrorMessage(createPlayer.error, 'create')}
            </AlertDescription>
          </Alert>
        )}
        <PlayerFormFields control={form.control} mode="create" isSkillLevelLocked={false} />
      </form>
    </ResponsiveDrawer>
  );
};
