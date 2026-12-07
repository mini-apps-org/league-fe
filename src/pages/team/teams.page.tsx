import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Plus, Search, Shield, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import type { Team } from '@/modules/team';
import { BulkDeleteBar } from '@/modules/team';
import { BulkDeleteDrawer } from '@/modules/team';
import { type BulkDeleteOutcome, BulkDeleteResult } from '@/modules/team';
import { TeamCreateDrawer } from '@/modules/team';
import { TeamDeleteDrawer } from '@/modules/team';
import { TeamEditDrawer } from '@/modules/team';
import { TeamCards } from '@/modules/team';
import { TeamsTable } from '@/modules/team';
import { TeamsTableSkeleton } from '@/modules/team';
import { TeamsToolbar } from '@/modules/team';
import { type TeamFilterName, useTeamFilters } from '@/modules/team';
import { useRoster, useTeams } from '@/modules/team';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { LoadMoreFooter } from '@/shared/components/LoadMoreFooter';
import { PageTitle } from '@/shared/components/PageTitle';
import { ScrollableTable } from '@/shared/components/ScrollableTable';
import { useIsMobile } from '@/shared/hooks/useMobile';
import { DEFAULT_PAGE_SIZE } from '@/shared/utils/paging';

type TeamsDrawer =
  | { kind: 'create' }
  | { kind: 'edit'; team: Team }
  | { kind: 'delete'; team: Team }
  | { kind: 'bulkDelete' };

export const TeamsPage = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canCreate = useHasPermission('team.create');
  const { params, hasFilters, setFilter, clearFilters } = useTeamFilters();
  const teamsQuery = useTeams(params);
  const [toolbarKey, setToolbarKey] = useState(0);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [drawer, setDrawer] = useState<TeamsDrawer | null>(null);
  const [bulkOutcome, setBulkOutcome] = useState<BulkDeleteOutcome | null>(null);

  const editingTeam = drawer?.kind === 'edit' ? drawer.team : null;
  // A captain must be on an active roster, so the candidates come from the filtered division.
  // With no division filter the query stays disabled and the captain cannot be changed here.
  const captainRosterQuery = useRoster(editingTeam?.id ?? '', {
    division_id: editingTeam === null ? '' : params.division_id,
    sort: 'joined_at',
    limit: DEFAULT_PAGE_SIZE,
  });
  const captainCandidates = captainRosterQuery.data?.pages.flatMap((page) => page.data) ?? [];

  const teams = teamsQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = teamsQuery.data?.pages[0]?.metadata.total ?? teams.length;
  const isEmpty = teamsQuery.isSuccess && teams.length === 0;

  // A new filter, sort or page size restarts the list, so a selection would point at rows
  // that are no longer shown.
  const handleFilterChange = (name: TeamFilterName, value: string) => {
    setSelectedIds(new Set());
    setFilter(name, value);
  };

  const handleClearFilters = () => {
    setSelectedIds(new Set());
    clearFilters();
    setToolbarKey((key) => {
      return key + 1;
    });
  };

  const handleToggle = (teamId: string) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);

      if (next.has(teamId)) {
        next.delete(teamId);
      } else {
        next.add(teamId);
      }

      return next;
    });
  };

  const handleToggleAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(teams.map((team) => team.id)) : new Set());
  };

  const handleBulkDeleted = (outcome: BulkDeleteOutcome) => {
    setBulkOutcome(outcome);
    // Failed rows stay selected, so trying again is one click.
    setSelectedIds(new Set(outcome.failures.map((failure) => failure.id)));
    setDrawer(null);
  };

  const closeDrawer = () => {
    setDrawer(null);
  };

  const handleEdit = (team: Team) => {
    setDrawer({ kind: 'edit', team });
  };

  const handleDelete = (team: Team) => {
    setDrawer({ kind: 'delete', team });
  };

  const rowsProps = {
    teams,
    selectedIds,
    onToggle: handleToggle,
    onToggleAll: handleToggleAll,
    onEdit: handleEdit,
    onDelete: handleDelete,
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <PageTitle>{t('admin.teamsTitle')}</PageTitle>
          <p className="text-sm text-muted-foreground">{t('teams.list.subtitle')}</p>
        </div>
        {canCreate && (
          <Button
            disabled={teamsQuery.isPending}
            onClick={() => {
              setDrawer({ kind: 'create' });
            }}
          >
            <Plus aria-hidden />
            {t('teams.create.open')}
          </Button>
        )}
      </div>

      {bulkOutcome !== null && (
        <BulkDeleteResult
          outcome={bulkOutcome}
          onDismiss={() => {
            setBulkOutcome(null);
          }}
        />
      )}

      <TeamsToolbar
        key={toolbarKey}
        params={params}
        disabled={teamsQuery.isPending}
        onFilterChange={handleFilterChange}
      />

      {selectedIds.size > 0 && (
        <BulkDeleteBar
          selectedCount={selectedIds.size}
          onClear={() => {
            setSelectedIds(new Set());
          }}
          onDelete={() => {
            setDrawer({ kind: 'bulkDelete' });
          }}
        />
      )}

      {teamsQuery.isPending && <TeamsTableSkeleton />}

      {teamsQuery.isError && teamsQuery.data === undefined && (
        <EmptyState
          icon={TriangleAlert}
          title={t('teams.list.errorTitle')}
          body={t('teams.list.errorBody')}
          action={
            <Button
              variant="outline"
              onClick={async () => {
                await teamsQuery.refetch();
              }}
            >
              {t('common.retry')}
            </Button>
          }
        />
      )}

      {isEmpty && !hasFilters && (
        <EmptyState
          icon={Shield}
          title={t('teams.list.emptyTitle')}
          body={t('teams.list.emptyBody')}
          action={
            canCreate ? (
              <Button
                onClick={() => {
                  setDrawer({ kind: 'create' });
                }}
              >
                {t('teams.create.open')}
              </Button>
            ) : undefined
          }
        />
      )}

      {isEmpty && hasFilters && (
        <EmptyState
          icon={Search}
          title={t('teams.list.noMatchesTitle')}
          body={t('teams.list.noMatchesBody')}
          action={
            <Button variant="outline" onClick={handleClearFilters}>
              {t('teams.filters.clear')}
            </Button>
          }
        />
      )}

      {teams.length > 0 && (
        <>
          <ScrollableTable
            hasMore={teamsQuery.hasNextPage && !teamsQuery.isFetchNextPageError}
            isLoadingMore={teamsQuery.isFetchingNextPage}
            onLoadMore={async () => {
              await teamsQuery.fetchNextPage();
            }}
          >
            {isMobile ? <TeamCards {...rowsProps} /> : <TeamsTable {...rowsProps} />}
          </ScrollableTable>
          {teamsQuery.isFetchNextPageError && (
            <ErrorBanner
              error={teamsQuery.error}
              onRetry={async () => {
                await teamsQuery.fetchNextPage();
              }}
            />
          )}
          <LoadMoreFooter
            summary={t('teams.list.showing', { shown: teams.length, total })}
            pageSize={params.limit}
            hasMore={teamsQuery.hasNextPage}
            endLabel={t('teams.list.allLoaded', { count: total })}
            onPageSizeChange={(pageSize) => {
              handleFilterChange('limit', String(pageSize));
            }}
          />
        </>
      )}

      {drawer?.kind === 'create' && (
        <TeamCreateDrawer defaultDivisionId={params.division_id} onClose={closeDrawer} />
      )}
      {drawer?.kind === 'edit' && (
        <TeamEditDrawer
          team={drawer.team}
          captainCandidates={captainCandidates}
          onClose={closeDrawer}
        />
      )}
      {drawer?.kind === 'delete' && (
        <TeamDeleteDrawer team={drawer.team} onClose={closeDrawer} onDeleted={closeDrawer} />
      )}
      {drawer?.kind === 'bulkDelete' && (
        <BulkDeleteDrawer
          teams={teams.filter((team) => selectedIds.has(team.id))}
          onClose={closeDrawer}
          onDeleted={handleBulkDeleted}
        />
      )}
    </div>
  );
};
