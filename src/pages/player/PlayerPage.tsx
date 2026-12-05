import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';

import { EmptyState } from '@/components/league/EmptyState';
import { ErrorBanner } from '@/components/league/ErrorBanner';
import { SkillLevelSquare } from '@/components/league/SkillLevelSquare';
import { PageTitle } from '@/components/PageTitle';
import { AddToTeamDrawer } from '@/components/players/AddToTeamDrawer';
import { EditPlayerDrawer } from '@/components/players/EditPlayerDrawer';
import { PlayerTeamsSection } from '@/components/players/PlayerTeamsSection';
import { FeeBadge } from '@/components/teams/FeeBadge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHasPermission } from '@/hooks/usePermissions';
import { usePlayer } from '@/hooks/usePlayers';
import { isNotFoundError } from '@/lib/errors';
import { formatDate, formatWinRate } from '@/lib/format';
import { ArrowLeft, Pencil, Search, UserPlus } from '@/lib/icons';
import { getSeasonTotals } from '@/lib/player-stats';
import { isUUID } from '@/lib/uuid';
import { ROUTES } from '@/utils';

type PlayerDrawer = 'edit' | 'addToTeam';

interface StatCardProps {
  label: string;
  value: string;
}

const StatCard = ({ label, value }: StatCardProps) => {
  return (
    <div className="flex flex-col gap-1 rounded-card border border-line bg-card p-4">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className="tabular text-lg font-semibold">{value}</span>
    </div>
  );
};

export const PlayerPage = () => {
  const { t } = useTranslation();
  const { id: rawPlayerId = '' } = useParams();
  // Not a UUID can't be a player; league-be would answer 400001, so it is shown as not found.
  const playerId = isUUID(rawPlayerId) ? rawPlayerId : '';
  const playerQuery = usePlayer(playerId);
  const [drawer, setDrawer] = useState<PlayerDrawer | null>(null);
  const canUpdate = useHasPermission('player.update');
  const canAddToTeam = useHasPermission('roster.create');

  const closeDrawer = () => {
    setDrawer(null);
  };

  const notFound = (
    <div className="flex flex-col gap-5">
      <PageTitle>{t('players.detail.title')}</PageTitle>
      <EmptyState
        icon={Search}
        title={t('players.detail.notFoundTitle')}
        body={t('players.detail.notFoundBody')}
        action={
          <Button asChild variant="outline">
            <Link to={ROUTES.ADMIN_PLAYERS}>
              <ArrowLeft aria-hidden />
              {t('players.detail.backToPlayers')}
            </Link>
          </Button>
        }
      />
    </div>
  );

  if (playerId === '') {
    return notFound;
  }

  if (playerQuery.isPending) {
    return (
      <div className="flex flex-col gap-5" aria-busy>
        <PageTitle>{t('players.detail.title')}</PageTitle>
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (playerQuery.isError && isNotFoundError(playerQuery.error)) {
    return notFound;
  }

  if (playerQuery.isError) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('players.detail.title')}</PageTitle>
        <ErrorBanner
          error={playerQuery.error}
          onRetry={() => {
            void playerQuery.refetch();
          }}
        />
      </div>
    );
  }

  const player = playerQuery.data;
  const totals = getSeasonTotals(player.active_teams);

  return (
    <div className="flex flex-col gap-8">
      <PageTitle>{t('players.detail.title')}</PageTitle>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold">{player.full_name}</h2>
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <SkillLevelSquare skillLevel={player.skill_level} />
            <FeeBadge isPaid={player.is_paid} />
            <span className="tabular text-muted-foreground">
              {player.member_id === '' ? t('players.list.noMemberId') : player.member_id}
            </span>
          </span>
          <p className="text-sm text-muted-foreground">
            {t('players.detail.added', { date: formatDate(player.created_at) })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canUpdate && (
            <Button
              variant="outline"
              onClick={() => {
                setDrawer('edit');
              }}
            >
              <Pencil aria-hidden />
              {t('players.edit.open')}
            </Button>
          )}
          {canAddToTeam && (
            <Button
              onClick={() => {
                setDrawer('addToTeam');
              }}
            >
              <UserPlus aria-hidden />
              {t('players.addToTeam.open')}
            </Button>
          )}
        </div>
      </div>

      <section className="flex flex-col gap-2" aria-label={t('players.detail.stats.detail')}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label={t('players.detail.stats.played')} value={String(totals.matchesPlayed)} />
          <StatCard label={t('players.detail.stats.won')} value={String(totals.matchesWon)} />
          <StatCard
            label={t('players.detail.stats.winRate')}
            value={formatWinRate(totals.matchesWon, totals.matchesPlayed)}
          />
          <StatCard label={t('players.detail.stats.points')} value={String(totals.totalPoints)} />
        </div>
        <p className="text-xs text-muted-foreground">{t('players.detail.stats.detail')}</p>
      </section>

      <PlayerTeamsSection
        activeTeams={player.active_teams ?? []}
        pastStints={player.past_stints ?? []}
      />

      {drawer === 'edit' && <EditPlayerDrawer player={player} onClose={closeDrawer} />}
      {drawer === 'addToTeam' && (
        <AddToTeamDrawer player={player} canMarkPaid={canUpdate} onClose={closeDrawer} />
      )}
    </div>
  );
};
