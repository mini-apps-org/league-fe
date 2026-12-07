import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { isConflictError } from '@/shared/utils/errors';

import { useCreateTeam } from '../services/team.hook';
import { getTeamErrorMessage } from '../utils/team-errors';
import { createTeamSchema, type CreateTeamValues } from '../utils/team-schema';
import { TeamCodeRules } from './TeamCodeRules';
import { TeamLookupField } from './TeamLookupField';
import { TeamTextField } from './TeamTextField';

const FORM_ID = 'create-team-form';

interface TeamCreateDrawerProps {
  // The list's division filter, so a team created while filtering lands in that division.
  defaultDivisionId: string;
  // Opened from a division's page, the team can only go into that division.
  isDivisionLocked?: boolean;
  onClose: () => void;
}

export const TeamCreateDrawer = ({
  defaultDivisionId,
  isDivisionLocked = false,
  onClose,
}: TeamCreateDrawerProps) => {
  const { t } = useTranslation();
  const createTeam = useCreateTeam();
  const form = useForm<CreateTeamValues>({
    resolver: zodResolver(createTeamSchema),
    defaultValues: { division_id: defaultDivisionId, venue_id: '', team_code: '', name: '' },
  });
  const teamCode = useWatch({ control: form.control, name: 'team_code' });

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const team = await createTeam.mutateAsync({
        division_id: values.division_id,
        team_code: values.team_code,
        name: values.name,
        venue_id: values.venue_id === '' ? undefined : values.venue_id,
      });
      toast.success(t('teams.create.success', { name: team.name }));
      onClose();
    } catch (err) {
      // The only conflict on create is the code: point at the field as well as the banner.
      if (isConflictError(err)) {
        form.setError('team_code', { message: 'duplicateCode' });
      }
    }
  });

  return (
    <ResponsiveDrawer
      title={t('teams.create.title')}
      description={t('teams.create.description')}
      isBusy={createTeam.isPending}
      footer={
        <>
          <Button variant="outline" disabled={createTeam.isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={createTeam.isPending}>
            {createTeam.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('teams.create.submit')}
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
        {createTeam.isError && (
          <Alert variant="destructive">
            <AlertTitle>{t('teams.create.failed')}</AlertTitle>
            <AlertDescription>{getTeamErrorMessage(createTeam.error, 'create')}</AlertDescription>
          </Alert>
        )}
        <FieldGroup>
          <TeamLookupField
            control={form.control}
            name="division_id"
            lookup="division"
            label={t('teams.form.division')}
            description={t('teams.form.divisionIdHint')}
            isRequired
            isDisabled={isDivisionLocked}
          />
          <TeamLookupField
            control={form.control}
            name="venue_id"
            lookup="venue"
            label={t('teams.form.venue')}
            description={t('teams.form.venueIdHint')}
            noneLabel={t('teams.lookup.noVenue')}
          />
          <TeamTextField
            control={form.control}
            name="team_code"
            label={t('teams.form.teamCode')}
            description={t('teams.form.teamCodeHint')}
            placeholder={t('teams.form.teamCodePlaceholder')}
            isRequired
            labelAddon={<TeamCodeRules teamCode={teamCode} />}
          />
          <TeamTextField
            control={form.control}
            name="name"
            label={t('teams.form.name')}
            placeholder={t('teams.form.namePlaceholder')}
            isRequired
          />
        </FieldGroup>
        <p className="text-sm text-muted-foreground">{t('teams.create.captainLater')}</p>
      </form>
    </ResponsiveDrawer>
  );
};
