import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { SkillLevelSquare } from '@/components/league/SkillLevelSquare';
import { SortableTableHead } from '@/components/league/SortableTableHead';
import { PlayerTeamLinks } from '@/components/players/PlayerTeamLinks';
import { FeeBadge } from '@/components/teams/FeeBadge';
import { PlayerAvatar } from '@/components/teams/PlayerAvatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import { getNextPlayerSort, type PlayerSortOption } from '@/lib/player-filters';
import { getPlayerPath } from '@/lib/player-paths';
import { getSortDirection } from '@/lib/sort';
import type { PlayerListItem, PlayerSortField } from '@/types/players';

export interface PlayerListProps {
  players: PlayerListItem[];
}

interface PlayersTableProps extends PlayerListProps {
  sort: PlayerSortOption;
  onSortChange: (sort: PlayerSortOption) => void;
}

export const PlayersTable = ({ players, sort, onSortChange }: PlayersTableProps) => {
  const { t } = useTranslation();

  const handleSort = (field: PlayerSortField) => {
    return () => {
      onSortChange(getNextPlayerSort(sort, field));
    };
  };

  return (
    <div className="rounded-card border border-line bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableTableHead
              label={t('players.list.columns.player')}
              direction={getSortDirection(sort, 'full_name')}
              onSort={handleSort('full_name')}
            />
            <SortableTableHead
              label={t('players.list.columns.skill')}
              direction={getSortDirection(sort, 'skill_level')}
              onSort={handleSort('skill_level')}
            />
            <TableHead>{t('players.list.columns.fees')}</TableHead>
            <TableHead>{t('players.list.columns.teams')}</TableHead>
            <SortableTableHead
              label={t('players.list.columns.added')}
              direction={getSortDirection(sort, 'created_at')}
              onSort={handleSort('created_at')}
            />
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((player) => (
            <TableRow key={player.id}>
              <TableCell>
                <span className="flex items-center gap-3">
                  <PlayerAvatar player={player} />
                  <span className="flex flex-col">
                    <Link
                      to={getPlayerPath(player.id)}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {player.full_name}
                    </Link>
                    <span className="tabular text-xs text-muted-foreground">
                      {player.member_id === '' ? t('players.list.noMemberId') : player.member_id}
                    </span>
                  </span>
                </span>
              </TableCell>
              <TableCell>
                <SkillLevelSquare skillLevel={player.skill_level} />
              </TableCell>
              <TableCell>
                <FeeBadge isPaid={player.is_paid} />
              </TableCell>
              <TableCell>
                <PlayerTeamLinks teams={player.active_teams} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(player.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
