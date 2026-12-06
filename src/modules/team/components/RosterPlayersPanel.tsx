import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { Search, UserPlus } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { LoadMoreFooter } from '@/shared/components/LoadMoreFooter';
import { ScrollableTable } from '@/shared/components/ScrollableTable';
import { useIsMobile } from '@/shared/hooks/useMobile';
import type { ApiPage } from '@/shared/types/api';

import type { RosterFilterName } from '../hooks/useRosterFilters';
import type { RosterPlayer } from '../services/team.type';
import type { RosterSortOption } from '../utils/roster-sort';
import type { PlayerActions } from './PlayerActionsMenu';
import { RosterCards } from './RosterCards';
import { RosterTable } from './RosterTable';
import { RosterToolbar } from './RosterToolbar';
import { TeamsTableSkeleton } from './TeamsTableSkeleton';

interface RosterPlayersPanelProps {
  rosterQuery: UseInfiniteQueryResult<InfiniteData<ApiPage<RosterPlayer>>>;
  query: string;
  sort: RosterSortOption;
  pageSize: number;
  playerActions: PlayerActions;
  onFilterChange: (name: RosterFilterName, value: string) => void;
  onPageSizeChange: (pageSize: number) => void;
  // Undefined when the user lacks the permission.
  onAddPlayer?: () => void;
}

// The Players tab. The toolbar stays mounted while a new search or sort loads, so typing
// never loses focus to the skeleton.
export const RosterPlayersPanel = ({
  rosterQuery,
  query,
  sort,
  pageSize,
  playerActions,
  onFilterChange,
  onPageSizeChange,
  onAddPlayer,
}: RosterPlayersPanelProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const players = rosterQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const total = rosterQuery.data?.pages[0]?.metadata.total ?? players.length;

  const handleSortChange = (nextSort: RosterSortOption) => {
    onFilterChange('sort', nextSort);
  };

  const renderBody = () => {
    if (rosterQuery.isPending) {
      return <TeamsTableSkeleton />;
    }

    if (rosterQuery.isError && rosterQuery.data === undefined) {
      return (
        <ErrorBanner
          error={rosterQuery.error}
          onRetry={async () => {
            await rosterQuery.refetch();
          }}
        />
      );
    }

    if (players.length === 0 && query !== '') {
      return (
        <EmptyState
          icon={Search}
          title={t('teams.roster.noMatchTitle', { query })}
          body={t('teams.roster.noMatchBody')}
          action={
            <Button
              variant="outline"
              onClick={() => {
                onFilterChange('q', '');
              }}
            >
              {t('teams.roster.clearSearch')}
            </Button>
          }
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
          onLoadMore={async () => {
            await rosterQuery.fetchNextPage();
          }}
        >
          {isMobile ? (
            <RosterCards players={players} {...playerActions} />
          ) : (
            <RosterTable
              players={players}
              sort={sort}
              onSortChange={handleSortChange}
              {...playerActions}
            />
          )}
        </ScrollableTable>
        {rosterQuery.isFetchNextPageError && (
          <ErrorBanner
            error={rosterQuery.error}
            onRetry={async () => {
              await rosterQuery.fetchNextPage();
            }}
          />
        )}
        <LoadMoreFooter
          summary={t('teams.roster.showing', {
            shown: players.length,
            total,
            sort: t(`teams.rosterSort.${sort}`),
          })}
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
    <div className="flex flex-col gap-4">
      <RosterToolbar query={query} sort={sort} total={total} onFilterChange={onFilterChange} />
      {renderBody()}
    </div>
  );
};
