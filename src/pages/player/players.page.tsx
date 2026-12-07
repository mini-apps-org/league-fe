import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Plus, Search, TriangleAlert, Users } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import type { PlayerSortOption } from '@/modules/player';
import { CreatePlayerDrawer } from '@/modules/player';
import { PlayerCards } from '@/modules/player';
import { PlayersTable } from '@/modules/player';
import { PlayersToolbar } from '@/modules/player';
import { usePlayerFilters } from '@/modules/player';
import { usePlayers } from '@/modules/player';
import { TeamsTableSkeleton } from '@/modules/team';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { LoadMoreFooter } from '@/shared/components/LoadMoreFooter';
import { PageTitle } from '@/shared/components/PageTitle';
import { ScrollableTable } from '@/shared/components/ScrollableTable';
import { useIsMobile } from '@/shared/hooks/useMobile';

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
              onClick={async () => {
                await playersQuery.refetch();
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
            onLoadMore={async () => {
              await playersQuery.fetchNextPage();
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
              onRetry={async () => {
                await playersQuery.fetchNextPage();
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
