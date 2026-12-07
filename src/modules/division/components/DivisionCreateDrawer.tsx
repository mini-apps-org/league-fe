import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { Session } from '@/modules/session';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { isConflictError, messageFor } from '@/shared/utils/errors';

import { useCreateDivision, useDivisions } from '../services/division.hook';
import { SESSION_DIVISIONS_LIMIT } from '../utils/division-filters';
import { getNightCounts } from '../utils/division-nights';
import { getDivisionPath } from '../utils/division-paths';
import {
  type DivisionFormValues,
  getDivisionFields,
  getDivisionSchema,
  NEW_DIVISION_VALUES,
} from '../utils/division-schema';
import { DivisionFormErrorSummary } from './DivisionFormErrorSummary';
import { DivisionFormFields } from './DivisionFormFields';

const FORM_ID = 'create-division-form';

interface DivisionCreateDrawerProps {
  session: Session;
  onClose: () => void;
}

export const DivisionCreateDrawer = ({ session, onClose }: DivisionCreateDrawerProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createDivision = useCreateDivision();
  // Already cached by the list: the night counts and the taken names come from it.
  const divisionsQuery = useDivisions({ session_id: session.id, limit: SESSION_DIVISIONS_LIMIT });
  const sessionDivisions = divisionsQuery.data ?? [];
  const form = useForm<DivisionFormValues>({
    resolver: zodResolver(
      getDivisionSchema({
        takenNames: sessionDivisions.map((division) => division.name),
        teamCount: 0,
      }),
    ),
    defaultValues: NEW_DIVISION_VALUES,
  });
  // A taken name is shown on its field, so only other failures need the banner.
  const hasServerError = createDivision.isError && !isConflictError(createDivision.error);

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const division = await createDivision.mutateAsync({
        session_id: session.id,
        ...getDivisionFields(values),
      });
      toast.success(t('divisions.create.success', { name: division.name }));
      onClose();
      await navigate(getDivisionPath(division.id));
    } catch (err) {
      // The only conflict on create is the name, unique within the session.
      if (isConflictError(err)) {
        form.setError('name', { message: 'duplicateName' }, { shouldFocus: true });
      }
    }
  });

  return (
    <ResponsiveDrawer
      title={t('divisions.create.title')}
      description={t('divisions.create.description', { session: session.name })}
      isBusy={createDivision.isPending}
      footer={
        <>
          <Button variant="outline" disabled={createDivision.isPending} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={createDivision.isPending}>
            {createDivision.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('divisions.create.submit')}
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
          <DivisionFormErrorSummary outcome={t('divisions.create.notSaved')} />
          {hasServerError && (
            <Alert variant="destructive">
              <AlertTitle>{t('divisions.create.failed')}</AlertTitle>
              <AlertDescription>{messageFor(createDivision.error)}</AlertDescription>
            </Alert>
          )}
          <DivisionFormFields
            sessionId={session.id}
            sessionName={session.name}
            nightCounts={getNightCounts(sessionDivisions, '')}
            teamCount={0}
          />
        </form>
      </FormProvider>
    </ResponsiveDrawer>
  );
};
