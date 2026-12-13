import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CalendarRange, Plus } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { PermissionGate } from '@/modules/auth';
import type { Session } from '@/modules/session';
import {
  ALL_SESSIONS,
  getSessionYears,
  SessionDeleteDrawer,
  SessionFormDrawer,
  SessionsList,
  SessionStats,
  useSessions,
  useSessionTableState,
} from '@/modules/session';
import { PageTitle } from '@/shared/components/PageTitle';

// The session stays set while a drawer closes, so its content doesn't change mid-animation.
interface DrawerTarget {
  isOpen: boolean;
  session: Session | null;
}

const CLOSED: DrawerTarget = { isOpen: false, session: null };

export const SessionsPage = () => {
  const { t } = useTranslation();
  const tableState = useSessionTableState();
  const allSessions = useSessions(ALL_SESSIONS);
  const [formTarget, setFormTarget] = useState<DrawerTarget>(CLOSED);
  const [deleteTarget, setDeleteTarget] = useState<DrawerTarget>(CLOSED);
  const hasSessions = (allSessions.data?.length ?? 0) > 0;

  const openCreate = (): void => {
    setFormTarget({ isOpen: true, session: null });
  };

  const newSessionButton = (
    <PermissionGate required="session.create">
      <Button onClick={openCreate}>
        <Plus aria-hidden />
        {t('admin.sessions.new')}
      </Button>
    </PermissionGate>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle description={t('admin.sessions.description')}>
          {t('admin.sessions.title')}
        </PageTitle>
        {newSessionButton}
      </div>

      {hasSessions && allSessions.data !== undefined && (
        <SessionStats sessions={allSessions.data} />
      )}

      <SessionsList
        tableState={tableState}
        sessionYears={getSessionYears(allSessions.data ?? [])}
        empty={{
          icon: CalendarRange,
          title: t('admin.sessions.states.emptyTitle'),
          body: t('admin.sessions.states.emptyBody'),
          action: newSessionButton,
        }}
        onEdit={(session) => {
          setFormTarget({ isOpen: true, session });
        }}
        onDelete={(session) => {
          setDeleteTarget({ isOpen: true, session });
        }}
      />

      <SessionFormDrawer
        open={formTarget.isOpen}
        session={formTarget.session ?? undefined}
        onOpenChange={(isOpen) => {
          setFormTarget((current) => ({ ...current, isOpen }));
        }}
      />
      <SessionDeleteDrawer
        open={deleteTarget.isOpen}
        session={deleteTarget.session}
        onOpenChange={(isOpen) => {
          setDeleteTarget((current) => ({ ...current, isOpen }));
        }}
        onDeleted={tableState.paging.goToFirstPage}
      />
    </div>
  );
};
