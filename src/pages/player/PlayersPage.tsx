import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/league/EmptyState';
import { ErrorBanner } from '@/components/league/ErrorBanner';
import { LoadMoreFooter } from '@/components/league/LoadMoreFooter';
import { ScrollableTable } from '@/components/league/ScrollableTable';
import { PageTitle } from '@/components/PageTitle';
import { CreatePlayerDrawer } from '@/components/players/CreatePlayerDrawer';
import { PlayerCards } from '@/components/players/PlayerCards';
import { PlayersTable } from '@/components/players/PlayersTable';
import { PlayersToolbar } from '@/components/players/PlayersToolbar';
import { TeamsTableSkeleton } from '@/components/teams/TeamsTableSkeleton';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/useMobile';
import { useHasPermission } from '@/hooks/usePermissions';
import { usePlayerFilters } from '@/hooks/usePlayerFilters';
import { usePlayers } from '@/hooks/usePlayers';
import { Plus, Search, TriangleAlert, Users } from '@/lib/icons';
import type { PlayerSortOption } from '@/lib/player-filters';

export const PlayersPage = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canCreate = useHasPermission('player.create');
  const filters = usePlayerFilters();
  const { params, hasFilters, setFilter, clearFilters } = filters;
  const playersQuery = usePlayers(params);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const players = playersQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = playersQuery.data?.pages[0]?.metadata.total ?? players.length;
  const isEmpty = playersQuery.isSuccess && players.length === 0;

  const openCreate = () => {
    setIsCreateOpen(true);
  };

  const handleSortChange = (sort: PlayerSortOption) => {
    setFilter('sort', sort);
  };

  console.log(players, 'players...');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <PageTitle>{t('players.title')}</PageTitle>
          <p className="text-sm text-muted-foreground">{t('players.subtitle')}</p>
        </div>
        {canCreate && (
          <Button disabled={playersQuery.isPending} onClick={openCreate}>
            <Plus aria-hidden />
            {t('players.create.open')}
          </Button>
        )}
      </div>

      <PlayersToolbar filters={filters} />

      {playersQuery.isPending && <TeamsTableSkeleton />}

      {playersQuery.isError && playersQuery.data === undefined && (
        <EmptyState
          icon={TriangleAlert}
          title={t('players.list.errorTitle')}
          body={t('players.list.errorBody')}
          action={
            <Button
              variant="outline"
              onClick={() => {
                void playersQuery.refetch();
              }}
            >
              {t('common.retry')}
            </Button>
          }
        />
      )}

      {isEmpty && !hasFilters && (
        <EmptyState
          icon={Users}
          title={t('players.list.emptyTitle')}
          body={t('players.list.emptyBody')}
          action={
            canCreate ? <Button onClick={openCreate}>{t('players.create.open')}</Button> : undefined
          }
        />
      )}

      {isEmpty && hasFilters && (
        <EmptyState
          icon={Search}
          title={t('players.list.noMatchesTitle')}
          body={t('players.list.noMatchesBody')}
          action={
            <Button variant="outline" onClick={clearFilters}>
              {t('players.filters.clear')}
            </Button>
          }
        />
      )}

      {players.length > 0 && (
        <>
          <ScrollableTable
            hasMore={playersQuery.hasNextPage && !playersQuery.isFetchNextPageError}
            isLoadingMore={playersQuery.isFetchingNextPage}
            onLoadMore={() => {
              void playersQuery.fetchNextPage();
            }}
          >
            {isMobile ? (
              <PlayerCards players={players} />
            ) : (
              <PlayersTable players={players} sort={params.sort} onSortChange={handleSortChange} />
            )}
          </ScrollableTable>
          {playersQuery.isFetchNextPageError && (
            <ErrorBanner
              error={playersQuery.error}
              onRetry={() => {
                void playersQuery.fetchNextPage();
              }}
            />
          )}
          <LoadMoreFooter
            summary={t('players.list.showing', { shown: players.length, total })}
            pageSize={params.limit}
            hasMore={playersQuery.hasNextPage}
            endLabel={t('players.list.allLoaded', { count: total })}
            onPageSizeChange={(pageSize) => {
              setFilter('limit', String(pageSize));
            }}
          />
        </>
      )}

      {isCreateOpen && (
        <CreatePlayerDrawer
          onClose={() => {
            setIsCreateOpen(false);
          }}
        />
      )}
    </div>
  );
};
