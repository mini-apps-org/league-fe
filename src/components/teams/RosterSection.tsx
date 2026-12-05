import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components/league/EmptyState';
import { ErrorBanner } from '@/components/league/ErrorBanner';
import { LoadMoreFooter } from '@/components/league/LoadMoreFooter';
import { ScrollableTable } from '@/components/league/ScrollableTable';
import type { PlayerActions } from '@/components/teams/PlayerActionsMenu';
import { RosterCards } from '@/components/teams/RosterCards';
import { RosterTable } from '@/components/teams/RosterTable';
import { TeamsTableSkeleton } from '@/components/teams/TeamsTableSkeleton';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/useMobile';
import { UserPlus } from '@/lib/icons';
import type { ApiPage } from '@/types/api';
import type { RosterPlayer } from '@/types/teams';

interface RosterSectionProps {
  rosterQuery: UseInfiniteQueryResult<InfiniteData<ApiPage<RosterPlayer>>>;
  pageSize: number;
  playerActions: PlayerActions;
  onPageSizeChange: (pageSize: number) => void;
  // Each is undefined when the user lacks its permission.
  onAddPlayer?: () => void;
}

export const RosterSection = ({
  rosterQuery,
  pageSize,
  playerActions,
  onPageSizeChange,
  onAddPlayer,
}: RosterSectionProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const players = rosterQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = rosterQuery.data?.pages[0]?.metadata.total ?? players.length;
  const isInitialError = rosterQuery.isError && rosterQuery.data === undefined;

  const renderBody = () => {
    if (rosterQuery.isPending) {
      return <TeamsTableSkeleton />;
    }

    if (isInitialError) {
      return (
        <ErrorBanner
          error={rosterQuery.error}
          onRetry={() => {
            void rosterQuery.refetch();
          }}
        />
      );
    }

    if (players.length === 0) {
      return (
        <EmptyState
          icon={UserPlus}
          title={t('teams.roster.emptyTitle')}
          body={t('teams.roster.emptyBody')}
          action={
            onAddPlayer === undefined ? undefined : (
              <Button onClick={onAddPlayer}>{t('teams.addPlayer.title')}</Button>
            )
          }
        />
      );
    }

    return (
      <>
        <ScrollableTable
          hasMore={rosterQuery.hasNextPage && !rosterQuery.isFetchNextPageError}
          isLoadingMore={rosterQuery.isFetchingNextPage}
          onLoadMore={() => {
            void rosterQuery.fetchNextPage();
          }}
        >
          {isMobile ? (
            <RosterCards players={players} {...playerActions} />
          ) : (
            <RosterTable players={players} {...playerActions} />
          )}
        </ScrollableTable>
        {rosterQuery.isFetchNextPageError && (
          <ErrorBanner
            error={rosterQuery.error}
            onRetry={() => {
              void rosterQuery.fetchNextPage();
            }}
          />
        )}
        <LoadMoreFooter
          summary={t('teams.roster.showing', { shown: players.length, total })}
          pageSize={pageSize}
          hasMore={rosterQuery.hasNextPage}
          endLabel={t('teams.roster.allLoaded', { count: total })}
          onPageSizeChange={onPageSizeChange}
        />
        <p className="text-sm text-muted-foreground">{t('teams.roster.captainNote')}</p>
      </>
    );
  };

  return (
    <section className="flex flex-col gap-4" aria-labelledby="roster-heading">
      <h3 id="roster-heading" className="text-lg font-semibold">
        {t('teams.roster.title')}
      </h3>
      {renderBody()}
    </section>
  );
};
