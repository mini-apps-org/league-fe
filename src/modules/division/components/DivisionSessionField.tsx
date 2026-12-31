import { useTranslation } from 'react-i18next';

import { Field, FieldDescription, FieldTitle } from '@/components/ui/field';
import { ALL_SESSIONS, useSessions } from '@/modules/session';
import { formatDateRange } from '@/shared/utils/format';

interface DivisionSessionFieldProps {
  sessionId: string;
  sessionName: string;
}

// Read-only: a division never moves session. The dates show once the sessions list is cached,
// as it is on the Divisions page.
export const DivisionSessionField = ({ sessionId, sessionName }: DivisionSessionFieldProps) => {
  const { t } = useTranslation();
  const sessionsQuery = useSessions(ALL_SESSIONS);
  const session = sessionsQuery.data?.find((candidate) => candidate.id === sessionId);
  const dates = session === undefined ? '' : formatDateRange(session.starts_on, session.ends_on);

  return (
    <Field>
      <FieldTitle>{t('divisions.form.session')}</FieldTitle>
      <p className="rounded-lg border border-border bg-muted px-3 py-2 text-sm">
        {dates === ''
          ? sessionName
          : t('divisions.form.sessionWithDates', { session: sessionName, dates })}
      </p>
      <FieldDescription>{t('divisions.form.sessionHint')}</FieldDescription>
    </Field>
  );
};
