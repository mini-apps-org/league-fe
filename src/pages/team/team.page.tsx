import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

import { ArrowLeft, Search } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHasPermission } from '@/modules/auth';
import type { PlayerActions } from '@/modules/team';
import type { RosterPlayer } from '@/modules/team';
import { AddPlayerDrawer } from '@/modules/team';
import { ConfirmRosterDrawer } from '@/modules/team';
import { DeleteTeamDrawer } from '@/modules/team';
import { EditTeamDrawer } from '@/modules/team';
import { RemovePlayerDrawer } from '@/modules/team';
import { RosterSection } from '@/modules/team';
import { TeamOverview } from '@/modules/team';
import { TransferPlayerDrawer } from '@/modules/team';
import { useRosterFilters } from '@/modules/team';
import { useUpdateTeam } from '@/modules/team';
import { useRoster, useTeam } from '@/modules/team';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { PageTitle } from '@/shared/components/PageTitle';
import { ROUTES } from '@/shared/constants';
import { isNotFoundError, messageFor } from '@/shared/utils/errors';
import { DEFAULT_PAGE_SIZE } from '@/shared/utils/paging';

type TeamDrawer =
  | { kind: 'edit' }
  | { kind: 'delete' }
  | { kind: 'addPlayer' }
  | { kind: 'confirmRoster' }
  | { kind: 'transfer'; player: RosterPlayer }
  | { kind: 'removePlayer'; player: RosterPlayer };

export const TeamPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: teamId = '' } = useParams();
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [drawer, setDrawer] = useState<TeamDrawer | null>(null);

  const canUpdateTeam = useHasPermission('team.update');
  const canDeleteTeam = useHasPermission('team.delete');
  const canAddPlayer = useHasPermission('roster.create');
  const canTransferPlayer = useHasPermission('roster.update');
  const canRemovePlayer = useHasPermission('roster.delete');
  // league-be maps confirm to roster.update, like a transfer.
  const canConfirmRoster = useHasPermission('roster.update');
  const rosterFilters = useRosterFilters();

  const teamQuery = useTeam(teamId);
  // A team belongs to one division, so its roster is always that division's. Empty until
  // the team loads, which keeps the roster query disabled.
  const divisionId = teamQuery.data?.division_id ?? '';
  const rosterQuery = useRoster(teamId, {
    division_id: divisionId,
    q: rosterFilters.query,
    sort: rosterFilters.sort,
    limit: pageSize,
  });
  const updateTeam = useUpdateTeam();
  const players = rosterQuery.data?.pages.flatMap((page) => page.data) ?? [];

  const closeDrawer = () => {
    setDrawer(null);
  };

  if (teamQuery.isPending) {
    return (
      <div className="flex flex-col gap-5" aria-busy>
        <PageTitle>{t('teams.detail.title')}</PageTitle>
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  // A soft-deleted team is a 404 too: it no longer exists anywhere in the league.
  if (teamQuery.isError && isNotFoundError(teamQuery.error)) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('teams.detail.title')}</PageTitle>
        <EmptyState
          icon={Search}
          title={t('teams.detail.notFoundTitle')}
          body={t('teams.detail.notFoundBody')}
          action={
            <Button asChild variant="outline">
              <Link to={ROUTES.ADMIN_TEAMS}>
                <ArrowLeft aria-hidden />
                {t('teams.detail.backToTeams')}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (teamQuery.isError) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('teams.detail.title')}</PageTitle>
        <ErrorBanner
          error={teamQuery.error}
          onRetry={async () => {
            await teamQuery.refetch();
          }}
        />
      </div>
    );
  }

  const team = teamQuery.data;
  const captain = players.find((player) => player.is_captain);
  // A search narrows the roster's total, so it no longer counts the team's players.
  const isSearching = rosterFilters.query !== '';

  const handleMakeCaptain = (player: RosterPlayer) => {
    updateTeam.mutate(
      { teamId: team.id, input: { captain_player_id: player.player_id } },
      {
        onSuccess: () => {
          toast.success(t('teams.roster.captainChanged', { name: player.full_name }));
        },
        onError: (err) => {
          toast.error(messageFor(err));
        },
      },
    );
  };

  const playerActions: PlayerActions = {
    onMakeCaptain: canUpdateTeam ? handleMakeCaptain : undefined,
    onTransfer: canTransferPlayer
      ? (player) => {
          setDrawer({ kind: 'transfer', player });
        }
      : undefined,
    onRemove: canRemovePlayer
      ? (player) => {
          setDrawer({ kind: 'removePlayer', player });
        }
      : undefined,
  };

  const openDrawer = (kind: 'edit' | 'delete' | 'addPlayer' | 'confirmRoster') => {
    return () => {
      setDrawer({ kind });
    };
  };

  return (
    <div className="flex flex-col gap-8">
      <PageTitle>{t('teams.detail.title')}</PageTitle>
      <TeamOverview
        team={team}
        captainName={captain?.full_name ?? null}
        activePlayers={!isSearching ? (rosterQuery.data?.pages[0]?.metadata.total ?? null) : null}
        onEdit={canUpdateTeam ? openDrawer('edit') : undefined}
        onDelete={canDeleteTeam ? openDrawer('delete') : undefined}
        onAddPlayer={canAddPlayer && rosterQuery.isSuccess ? openDrawer('addPlayer') : undefined}
      />
      <RosterSection
        teamId={team.id}
        divisionId={divisionId}
        rosterQuery={rosterQuery}
        query={rosterFilters.query}
        sort={rosterFilters.sort}
        pageSize={pageSize}
        playerActions={playerActions}
        onFilterChange={rosterFilters.setFilter}
        onPageSizeChange={setPageSize}
        onAddPlayer={canAddPlayer ? openDrawer('addPlayer') : undefined}
        onConfirmRoster={canConfirmRoster ? openDrawer('confirmRoster') : undefined}
      />

      {drawer?.kind === 'edit' && (
        <EditTeamDrawer team={team} captainCandidates={players} onClose={closeDrawer} />
      )}
      {drawer?.kind === 'delete' && (
        <DeleteTeamDrawer
          team={team}
          onClose={closeDrawer}
          onDeleted={async () => {
            await navigate(ROUTES.ADMIN_TEAMS);
          }}
        />
      )}
      {drawer?.kind === 'addPlayer' && (
        <AddPlayerDrawer team={team} divisionId={divisionId} onClose={closeDrawer} />
      )}
      {drawer?.kind === 'confirmRoster' && (
        <ConfirmRosterDrawer team={team} divisionId={divisionId} onClose={closeDrawer} />
      )}
      {drawer?.kind === 'transfer' && (
        <TransferPlayerDrawer
          team={team}
          divisionId={divisionId}
          player={drawer.player}
          onClose={closeDrawer}
        />
      )}
      {drawer?.kind === 'removePlayer' && (
        <RemovePlayerDrawer
          team={team}
          divisionId={divisionId}
          player={drawer.player}
          onClose={closeDrawer}
        />
      )}
    </div>
  );
};
