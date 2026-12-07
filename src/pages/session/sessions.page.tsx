import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CalendarRange, Funnel, Plus, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { PermissionGate } from '@/modules/auth';
import type { Session } from '@/modules/session';
import { useSessionPage, useSessions } from '@/modules/session';
import { useSessionFilters } from '@/modules/session';
import { useSessionPagination } from '@/modules/session';
import {
  ALL_SESSIONS,
  DEFAULT_SESSION_SORT,
  getSessionYears,
  hasSessionFilters,
} from '@/modules/session';
import { SessionDeleteDrawer } from '@/modules/session';
import { SessionFilterChips } from '@/modules/session';
import { SessionFormDrawer } from '@/modules/session';
import { SessionPagination } from '@/modules/session';
import { SessionStats } from '@/modules/session';
import { SessionsToolbar } from '@/modules/session';
import { SessionTable } from '@/modules/session';
import { SessionTableSkeleton } from '@/modules/session';
import { ErrorCodeChip } from '@/shared/components/ErrorCodeChip';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { messageFor } from '@/shared/utils/errors';

// The session stays set while a drawer closes, so its content doesn't change mid-animation.
interface DrawerTarget {
  isOpen: boolean;
  session: Session | null;
}

const CLOSED: DrawerTarget = { isOpen: false, session: null };

export const SessionsPage = () => {
  const { t } = useTranslation();
  const { filters, updateFilters, clearFilters } = useSessionFilters();
  const pagination = useSessionPagination(filters);
  const sessions = useSessionPage(filters, {
    cursor: pagination.cursor,
    limit: pagination.pageSize,
  });
  // Cached from the first page: league-be sends the filtered total with it only.
  const firstPage = useSessionPage(filters, { limit: pagination.pageSize });
  const allSessions = useSessions(ALL_SESSIONS);
  const [formTarget, setFormTarget] = useState<DrawerTarget>(CLOSED);
  const [deleteTarget, setDeleteTarget] = useState<DrawerTarget>(CLOSED);
  const totalCount = allSessions.data?.length ?? 0;
  const hasNoSessions =
    sessions.isSuccess && sessions.data.data.length === 0 && !hasSessionFilters(filters);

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

  const renderList = () => {
    if (sessions.isPending) {
      return <SessionTableSkeleton />;
    }

    if (sessions.isError) {
      return (
        <StateCard
          bordered={false}
          tone="destructive"
          icon={TriangleAlert}
          title={t('admin.sessions.states.errorTitle')}
          body={
            <>
              {messageFor(sessions.error)} <ErrorCodeChip error={sessions.error} />
            </>
          }
          action={
            <Button
              variant="outline"
              onClick={async () => {
                await sessions.refetch();
              }}
            >
              {t('admin.sessions.states.retry')}
            </Button>
          }
        />
      );
    }

    if (hasNoSessions) {
      return (
        <StateCard
          bordered={false}
          tone="highlight"
          icon={CalendarRange}
          title={t('admin.sessions.states.emptyTitle')}
          body={t('admin.sessions.states.emptyBody')}
          action={newSessionButton}
        />
      );
    }

    if (sessions.data.data.length === 0) {
      return (
        <StateCard
          bordered={false}
          icon={Funnel}
          title={t('admin.sessions.states.filteredTitle')}
          body={t('admin.sessions.states.filteredBody', { count: totalCount })}
          action={
            <Button variant="outline" onClick={clearFilters}>
              {t('admin.sessions.clearFilters')}
            </Button>
          }
        />
      );
    }

    return (
      <SessionTable
        sessions={sessions.data.data}
        pagination={
          <SessionPagination
            pagination={pagination}
            shownCount={sessions.data.data.length}
            totalCount={firstPage.data?.metadata.total ?? sessions.data.data.length}
            nextCursor={sessions.data.metadata.next_cursor}
            isChangingPage={sessions.isPlaceholderData}
          />
        }
        sort={filters.sort ?? DEFAULT_SESSION_SORT}
        onSortChange={(sort) => {
          updateFilters({ sort });
        }}
        onEdit={(session) => {
          setFormTarget({ isOpen: true, session });
        }}
        onDelete={(session) => {
          setDeleteTarget({ isOpen: true, session });
        }}
      />
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle description={t('admin.sessions.description')}>
          {t('admin.sessions.title')}
        </PageTitle>
        {newSessionButton}
      </div>

      {sessions.isSuccess && !hasNoSessions && allSessions.data !== undefined && (
        <SessionStats sessions={allSessions.data} />
      )}

      <SessionsToolbar
        filters={filters}
        sessionYears={getSessionYears(allSessions.data ?? [])}
        isDisabled={!sessions.isSuccess || hasNoSessions}
        onFiltersChange={updateFilters}
      />
      <SessionFilterChips
        filters={filters}
        onFiltersChange={updateFilters}
        onClearFilters={clearFilters}
      />

      <div className="overflow-hidden rounded-card border bg-card">{renderList()}</div>

      <SessionFormDrawer
        open={formTarget.isOpen}
        session={formTarget.session ?? undefined}
        onOpenChange={(isOpen) => {
          setFormTarget((current) => {
            return { ...current, isOpen };
          });
        }}
      />
      <SessionDeleteDrawer
        open={deleteTarget.isOpen}
        session={deleteTarget.session}
        onOpenChange={(isOpen) => {
          setDeleteTarget((current) => {
            return { ...current, isOpen };
          });
        }}
        onDeleted={pagination.goToFirstPage}
      />
    </div>
  );
};
