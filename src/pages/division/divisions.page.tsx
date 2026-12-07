import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CalendarRange, Plus, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useHasPermission } from '@/modules/auth';
import { DivisionCreateDrawer, SessionDivisions, useDivisionFilters } from '@/modules/division';
import { ALL_SESSIONS, useSessions } from '@/modules/session';
import { TeamsTableSkeleton } from '@/modules/team';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';

// The admin's divisions for one session, chosen in the header and kept in the URL.
export const DivisionsPage = () => {
  const { t } = useTranslation();
  const sessionsQuery = useSessions(ALL_SESSIONS);
  const sessions = sessionsQuery.data ?? [];
  const filters = useDivisionFilters(sessionsQuery.data);
  const selectedSession = sessions.find((session) => session.id === filters.params.session_id);
  const canCreate = useHasPermission('division.create');
  const [isCreating, setIsCreating] = useState(false);

  const openCreate = () => {
    setIsCreating(true);
  };

  const closeCreate = () => {
    setIsCreating(false);
  };

  const getContent = () => {
    if (sessionsQuery.isPending) {
      return <TeamsTableSkeleton />;
    }

    if (sessionsQuery.isError) {
      return (
        <StateCard
          icon={TriangleAlert}
          tone="destructive"
          title={t('divisions.sessionsErrorTitle')}
          body={t('divisions.list.errorBody')}
          action={
            <Button
              variant="outline"
              onClick={async () => {
                await sessionsQuery.refetch();
              }}
            >
              {t('common.retry')}
            </Button>
          }
        />
      );
    }

    if (selectedSession === undefined) {
      return (
        <StateCard
          icon={CalendarRange}
          title={t('divisions.noSessionsTitle')}
          body={t('divisions.noSessionsBody')}
        />
      );
    }

    return <SessionDivisions session={selectedSession} filters={filters} onCreate={openCreate} />;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageTitle description={t('divisions.intro')}>{t('admin.divisionsTitle')}</PageTitle>
        {sessions.length > 0 && (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select value={filters.params.session_id} onValueChange={filters.setSessionId}>
              <SelectTrigger className="w-full sm:w-56" aria-label={t('divisions.session')}>
                <span className="text-muted-foreground">{t('divisions.session')}:</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sessions.map((session) => (
                  <SelectItem key={session.id} value={session.id}>
                    {session.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {canCreate && selectedSession !== undefined && (
              <Button className="w-full sm:w-auto" onClick={openCreate}>
                <Plus aria-hidden />
                {t('divisions.create.open')}
              </Button>
            )}
          </div>
        )}
      </div>
      {getContent()}
      {isCreating && selectedSession !== undefined && (
        <DivisionCreateDrawer session={selectedSession} onClose={closeCreate} />
      )}
    </div>
  );
};
