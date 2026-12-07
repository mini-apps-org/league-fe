import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Plus, Search, Shield, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import type { Team } from '@/modules/team';
import {
  BulkDeleteBar,
  BulkDeleteDrawer,
  type BulkDeleteOutcome,
  BulkDeleteResult,
  TeamCards,
  TeamDeleteDrawer,
  TeamEditDrawer,
  type TeamFilterName,
  TeamsTable,
  TeamsTableSkeleton,
  TeamsToolbar,
  useRoster,
  useTeamFilters,
  useTeams,
} from '@/modules/team';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { LoadMoreFooter } from '@/shared/components/LoadMoreFooter';
import { ScrollableTable } from '@/shared/components/ScrollableTable';
import { StateCard } from '@/shared/components/StateCard';
import { useIsMobile } from '@/shared/hooks/useMobile';
import { DEFAULT_PAGE_SIZE } from '@/shared/utils/paging';

import type { Division } from '../services/division.type';

type TeamDrawer =
  { kind: 'edit'; team: Team } | { kind: 'delete'; team: Team } | { kind: 'bulkDelete' };

interface DivisionTeamsProps {
  division: Division;
  // Set when the admin may create teams; the empty state offers it.
  onCreateTeam?: () => void;
}

// The division's teams: the Teams list with the division fixed. Search, venue, sort and page
// size stay in the URL, as on the Teams page.
export const DivisionTeams = ({ division, onCreateTeam }: DivisionTeamsProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const filters = useTeamFilters();
  const params = { ...filters.params, division_id: division.id };
  // The division is the page's, so only search and venue narrow the list.
  const hasFilters = params.q !== '' || params.venue_id !== '';
  const teamsQuery = useTeams(params);
  const [toolbarKey, setToolbarKey] = useState(0);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [drawer, setDrawer] = useState<TeamDrawer | null>(null);
  const [bulkOutcome, setBulkOutcome] = useState<BulkDeleteOutcome | null>(null);

  const editingTeam = drawer?.kind === 'edit' ? drawer.team : null;
  // A captain must be on the team's active roster in this division.
  const captainRosterQuery = useRoster(editingTeam?.id ?? '', {
    division_id: editingTeam === null ? '' : division.id,
    sort: 'joined_at',
    limit: DEFAULT_PAGE_SIZE,
  });
  const captainCandidates = captainRosterQuery.data?.pages.flatMap((page) => page.data) ?? [];

  const teams = teamsQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = teamsQuery.data?.pages[0]?.metadata.total ?? teams.length;
  const isEmpty = teamsQuery.isSuccess && teams.length === 0;

  const handleFilterChange = (name: TeamFilterName, value: string) => {
    setSelectedIds(new Set());
    filters.setFilter(name, value);
  };

  const handleClearFilters = () => {
    setSelectedIds(new Set());
    filters.clearFilters();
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
    setSelectedIds(new Set(outcome.failures.map((failure) => failure.id)));
    setDrawer(null);
  };

  const closeDrawer = () => {
    setDrawer(null);
  };

  const getSummary = (): string => {
    if (hasFilters) {
      return t('teams.list.showing', { shown: teams.length, total });
    }

    if (division.max_teams === null) {
      return t('divisions.detail.teams.count', { count: division.team_count });
    }

    return t('divisions.detail.teams.slotsFilled', {
      count: division.team_count,
      max: division.max_teams,
    });
  };

  const rowsProps = {
    teams,
    selectedIds,
    onToggle: handleToggle,
    onToggleAll: handleToggleAll,
    onEdit: (team: Team) => {
      setDrawer({ kind: 'edit', team });
    },
    onDelete: (team: Team) => {
      setDrawer({ kind: 'delete', team });
    },
  };

  return (
    <section className="flex flex-col gap-4" aria-labelledby="division-teams-title">
      <h2 id="division-teams-title" className="text-lg font-semibold">
        {t('divisions.detail.teams.title')}
      </h2>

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
        isDivisionFixed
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
        <StateCard
          icon={TriangleAlert}
          tone="destructive"
          title={t('divisions.detail.teams.errorTitle')}
          body={t('divisions.list.errorBody')}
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
        <StateCard
          icon={Shield}
          title={t('divisions.detail.teams.emptyTitle')}
          body={t('divisions.detail.teams.emptyBody', { name: division.name })}
          action={
            onCreateTeam !== undefined && (
              <Button onClick={onCreateTeam}>
                <Plus aria-hidden />
                {t('teams.create.open')}
              </Button>
            )
          }
        />
      )}

      {isEmpty && hasFilters && (
        <StateCard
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
            summary={getSummary()}
            pageSize={params.limit}
            hasMore={teamsQuery.hasNextPage}
            endLabel={t('teams.list.allLoaded', { count: total })}
            onPageSizeChange={(pageSize) => {
              handleFilterChange('limit', String(pageSize));
            }}
          />
        </>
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
    </section>
  );
};
