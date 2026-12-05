import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import type { PlayerActions } from '@/components/teams/PlayerActionsMenu';
import { RosterConfirmationBanner } from '@/components/teams/RosterConfirmationBanner';
import { RosterHistory } from '@/components/teams/RosterHistory';
import { RosterPlayersPanel } from '@/components/teams/RosterPlayersPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { RosterFilterName } from '@/hooks/useRosterFilters';
import type { RosterSortOption } from '@/lib/roster-sort';
import type { ApiPage } from '@/types/api';
import type { RosterPlayer } from '@/types/teams';

interface RosterSectionProps {
  teamId: string;
  // The team's own division: a team belongs to one, and every roster call is scoped to it.
  divisionId: string;
  rosterQuery: UseInfiniteQueryResult<InfiniteData<ApiPage<RosterPlayer>>>;
  query: string;
  sort: RosterSortOption;
  pageSize: number;
  playerActions: PlayerActions;
  onFilterChange: (name: RosterFilterName, value: string) => void;
  onPageSizeChange: (pageSize: number) => void;
  // Each is undefined when the user lacks its permission.
  onAddPlayer?: () => void;
  onConfirmRoster?: () => void;
}

export const RosterSection = ({
  teamId,
  divisionId,
  rosterQuery,
  query,
  sort,
  pageSize,
  playerActions,
  onFilterChange,
  onPageSizeChange,
  onAddPlayer,
  onConfirmRoster,
}: RosterSectionProps) => {
  const { t } = useTranslation();
  const isRosterEmpty =
    query === '' && rosterQuery.isSuccess && rosterQuery.data.pages[0]?.data.length === 0;

  return (
    <section className="flex flex-col gap-4" aria-labelledby="roster-heading">
      <h3 id="roster-heading" className="text-lg font-semibold">
        {t('teams.roster.title')}
      </h3>
      <RosterConfirmationBanner
        teamId={teamId}
        divisionId={divisionId}
        isRosterEmpty={isRosterEmpty}
        onConfirm={onConfirmRoster}
      />
      <Tabs defaultValue="players">
        <TabsList>
          <TabsTrigger value="players">{t('teams.roster.playersTab')}</TabsTrigger>
          <TabsTrigger value="history">{t('teams.history.tab')}</TabsTrigger>
        </TabsList>
        <TabsContent value="players">
          <RosterPlayersPanel
            rosterQuery={rosterQuery}
            query={query}
            sort={sort}
            pageSize={pageSize}
            playerActions={playerActions}
            onFilterChange={onFilterChange}
            onPageSizeChange={onPageSizeChange}
            onAddPlayer={onAddPlayer}
          />
        </TabsContent>
        <TabsContent value="history">
          <RosterHistory teamId={teamId} divisionId={divisionId} />
        </TabsContent>
      </Tabs>
    </section>
  );
};
