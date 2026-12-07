import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { isConflictError, messageFor } from '@/shared/utils/errors';

import { useDivisions, useUpdateDivision } from '../services/division.hook';
import type { Division, DivisionClashPlayer, PlayDay } from '../services/division.type';
import { getClashPlayers } from '../utils/division-errors';
import { SESSION_DIVISIONS_LIMIT } from '../utils/division-filters';
import { getNightCounts } from '../utils/division-nights';
import {
  type DivisionFormValues,
  getDivisionFormValues,
  getDivisionPatch,
  getDivisionSchema,
} from '../utils/division-schema';
import { DivisionClashAlert } from './DivisionClashAlert';
import { DivisionFormErrorSummary } from './DivisionFormErrorSummary';
import { DivisionFormFields } from './DivisionFormFields';
import { DivisionStatusField } from './DivisionStatusField';

const FORM_ID = 'edit-division-form';

interface NightClash {
  playDay: PlayDay;
  players: DivisionClashPlayer[];
}

interface DivisionEditDrawerProps {
  division: Division;
  onClose: () => void;
}

export const DivisionEditDrawer = ({ division, onClose }: DivisionEditDrawerProps) => {
  const { t } = useTranslation();
  const updateDivision = useUpdateDivision();
  const [clash, setClash] = useState<NightClash | null>(null);
  const [isServerErrorShown, setIsServerErrorShown] = useState(false);
  // Cached by the list; from a deep link it loads beside the drawer.
  const divisionsQuery = useDivisions({
    session_id: division.session_id,
    limit: SESSION_DIVISIONS_LIMIT,
  });
  const otherDivisions = (divisionsQuery.data ?? []).filter(
    (candidate) => candidate.id !== division.id,
  );
  const form = useForm<DivisionFormValues>({
    resolver: zodResolver(
      getDivisionSchema({
        takenNames: otherDivisions.map((candidate) => candidate.name),
        teamCount: division.team_count,
      }),
    ),
    defaultValues: getDivisionFormValues(division),
  });
  const playDay = useWatch({ control: form.control, name: 'play_day' });
  // Saving the same night again would clash again, so Save waits for another night.
  const isClashing = clash !== null && playDay === String(clash.playDay);

  const handleError = (err: unknown, values: DivisionFormValues) => {
    const players = getClashPlayers(err);

    if (players.length > 0) {
      setClash({ playDay: Number(values.play_day) as PlayDay, players });
      form.setError('play_day', { message: 'clash' });

      return;
    }

    // Any other conflict on a rename is the name, unique within the session.
    if (isConflictError(err) && values.name.trim() !== division.name) {
      form.setError('name', { message: 'duplicateName' }, { shouldFocus: true });

      return;
    }

    setIsServerErrorShown(true);
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    const patch = getDivisionPatch(division, values);

    if (Object.keys(patch).length === 0) {
      onClose();

      return;
    }

    setIsServerErrorShown(false);
    try {
      const saved = await updateDivision.mutateAsync({ divisionId: division.id, input: patch });
      toast.success(t('divisions.edit.success', { name: saved.name }));
      onClose();
    } catch (err) {
      handleError(err, values);
    }
  });

  return (
    <ResponsiveDrawer
      title={t('divisions.edit.title')}
      description={t('divisions.edit.description', { name: division.name })}
      isBusy={updateDivision.isPending}
      footer={
        <>
          <Button variant="outline" disabled={updateDivision.isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={updateDivision.isPending || isClashing}>
            {updateDivision.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('divisions.edit.submit')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <FormProvider {...form}>
        <form
          id={FORM_ID}
          noValidate
          className="flex flex-col gap-4"
          onSubmit={async (event) => {
            await handleSubmit(event);
          }}
        >
          {isClashing ? (
            <DivisionClashAlert playDay={clash.playDay} players={clash.players} />
          ) : (
            <DivisionFormErrorSummary outcome={t('divisions.edit.notSaved')} />
          )}
          {isServerErrorShown && (
            <Alert variant="destructive">
              <AlertTitle>{t('divisions.edit.failed')}</AlertTitle>
              <AlertDescription>{messageFor(updateDivision.error)}</AlertDescription>
            </Alert>
          )}
          <DivisionFormFields
            sessionId={division.session_id}
            sessionName={division.session_name}
            nightCounts={getNightCounts(divisionsQuery.data ?? [], division.id)}
            teamCount={division.team_count}
            formatHint={t('divisions.form.formatLocked')}
          />
          <DivisionStatusField />
        </form>
      </FormProvider>
    </ResponsiveDrawer>
  );
};
