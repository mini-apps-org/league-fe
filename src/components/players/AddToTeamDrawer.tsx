import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { ResponsiveDrawer } from '@/components/league/ResponsiveDrawer';
import { DivisionTeamSelect } from '@/components/players/DivisionTeamSelect';
import { EligibilityChecklist } from '@/components/players/EligibilityChecklist';
import { DivisionSelect } from '@/components/teams/DivisionSelect';
import { IdFilterInput } from '@/components/teams/IdFilterInput';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { useAddPlayerToTeam, useUpdatePlayer } from '@/hooks/usePlayerMutations';
import { LoaderCircle } from '@/lib/icons';
import { getEligibility, isEligible } from '@/lib/player-eligibility';
import { getPlayerErrorMessage } from '@/lib/player-errors';
import type { Player } from '@/types/players';
import type { Team } from '@/types/teams';

const DIVISION_FIELD_ID = 'add-to-team-division';
const TEAM_FIELD_ID = 'add-to-team-team';

interface AddToTeamDrawerProps {
  player: Player;
  // False without player.update: then an unpaid player can't be marked paid from here.
  canMarkPaid: boolean;
  onClose: () => void;
}

// The roster write from the player's side. The checklist shows what the profile proves; the
// division's roster rules and the session are league-be's to answer on the add.
export const AddToTeamDrawer = ({ player, canMarkPaid, onClose }: AddToTeamDrawerProps) => {
  const { t } = useTranslation();
  const [divisionId, setDivisionId] = useState('');
  const [team, setTeam] = useState<Team | null>(null);
  const addToTeam = useAddPlayerToTeam();
  const updatePlayer = useUpdatePlayer();

  const eligibility = getEligibility(player, divisionId);
  const clashingTeam = (player.active_teams ?? []).find(
    (active) => active.division_id === divisionId,
  );
  const canAdd = team !== null && isEligible(eligibility);
  const isBusy = addToTeam.isPending || updatePlayer.isPending;
  const isFeeFailing = !player.is_paid;

  const handleDivisionChange = (nextDivisionId: string) => {
    setDivisionId(nextDivisionId);
    setTeam(null);
    addToTeam.reset();
  };

  const handleMarkPaid = () => {
    updatePlayer.mutate(
      { playerId: player.id, input: { is_paid: true } },
      {
        onSuccess: () => {
          toast.success(t('players.addToTeam.markedPaid', { name: player.full_name }));
        },
      },
    );
  };

  const handleAdd = async () => {
    if (team === null) {
      return;
    }

    try {
      await addToTeam.mutateAsync({ teamId: team.id, divisionId, playerId: player.id });
      toast.success(t('players.addToTeam.success', { name: player.full_name, team: team.name }));
      onClose();
    } catch {
      // Shown in the drawer.
    }
  };

  const getErrorMessage = (): string | undefined => {
    if (addToTeam.isError) {
      return getPlayerErrorMessage(addToTeam.error, 'addToTeam');
    }

    return updatePlayer.isError ? getPlayerErrorMessage(updatePlayer.error, 'update') : undefined;
  };

  const errorMessage = getErrorMessage();

  return (
    <ResponsiveDrawer
      title={t('players.addToTeam.title', { name: player.full_name })}
      description={t('players.addToTeam.description')}
      isBusy={isBusy}
      footer={
        <>
          <Button variant="outline" disabled={isBusy} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            disabled={!canAdd || isBusy}
            onClick={() => {
              void handleAdd();
            }}
          >
            {addToTeam.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('players.addToTeam.submit')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={DIVISION_FIELD_ID}>{t('players.addToTeam.division')}</FieldLabel>
            <DivisionSelect
              id={DIVISION_FIELD_ID}
              value={divisionId}
              fallback={
                <IdFilterInput
                  label={t('teams.form.divisionId')}
                  initialValue={divisionId}
                  disabled={isBusy}
                  onApply={handleDivisionChange}
                />
              }
              onValueChange={handleDivisionChange}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={TEAM_FIELD_ID}>{t('players.addToTeam.team')}</FieldLabel>
            {divisionId === '' ? (
              <p className="text-sm text-muted-foreground">
                {t('players.addToTeam.chooseDivisionFirst')}
              </p>
            ) : (
              <DivisionTeamSelect
                key={divisionId}
                id={TEAM_FIELD_ID}
                divisionId={divisionId}
                value={team?.id ?? ''}
                onTeamChange={setTeam}
              />
            )}
          </Field>
        </FieldGroup>
        <EligibilityChecklist rows={eligibility} clashingTeamName={clashingTeam?.team_name ?? ''} />
        {isFeeFailing && canMarkPaid && (
          <Button
            variant="outline"
            className="self-start"
            disabled={isBusy}
            onClick={handleMarkPaid}
          >
            {updatePlayer.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('players.addToTeam.markPaid')}
          </Button>
        )}
        {errorMessage !== undefined && (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
      </div>
    </ResponsiveDrawer>
  );
};
