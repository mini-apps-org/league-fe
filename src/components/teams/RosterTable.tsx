import { useTranslation } from 'react-i18next';

import { SkillLevelSquare } from '@/components/league/SkillLevelSquare';
import { SortableTableHead } from '@/components/league/SortableTableHead';
import { FeeBadge } from '@/components/teams/FeeBadge';
import { type PlayerActions, PlayerActionsMenu } from '@/components/teams/PlayerActionsMenu';
import { PlayerAvatar } from '@/components/teams/PlayerAvatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, formatWinRate } from '@/lib/format';
import { getNextRosterSort, type RosterSortOption } from '@/lib/roster-sort';
import { getSortDirection } from '@/lib/sort';
import type { RosterPlayer, RosterSort, RosterSortField } from '@/types/teams';

export interface RosterListProps extends PlayerActions {
  players: RosterPlayer[];
}

interface RosterTableProps extends RosterListProps {
  sort: RosterSort;
  onSortChange: (sort: RosterSortOption) => void;
}

export const RosterTable = ({ players, sort, onSortChange, ...actions }: RosterTableProps) => {
  const { t } = useTranslation();

  const handleSort = (field: RosterSortField) => {
    return () => {
      onSortChange(getNextRosterSort(sort, field));
    };
  };

  return (
    <div className="rounded-card border border-line bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableTableHead
              label={t('teams.roster.columns.player')}
              direction={getSortDirection(sort, 'full_name')}
              onSort={handleSort('full_name')}
            />
            <SortableTableHead
              label={t('teams.roster.columns.skill')}
              direction={getSortDirection(sort, 'skill_level')}
              onSort={handleSort('skill_level')}
            />
            <TableHead>{t('teams.roster.columns.fees')}</TableHead>
            <SortableTableHead
              label={t('teams.roster.columns.played')}
              direction={getSortDirection(sort, 'matches_played')}
              align="end"
              onSort={handleSort('matches_played')}
            />
            <SortableTableHead
              label={t('teams.roster.columns.won')}
              direction={getSortDirection(sort, 'matches_won')}
              align="end"
              onSort={handleSort('matches_won')}
            />
            <TableHead className="text-right">{t('teams.roster.columns.winRate')}</TableHead>
            <SortableTableHead
              label={t('teams.roster.columns.points')}
              direction={getSortDirection(sort, 'total_points')}
              align="end"
              onSort={handleSort('total_points')}
            />
            <SortableTableHead
              label={t('teams.roster.columns.joined')}
              direction={getSortDirection(sort, 'joined_at')}
              onSort={handleSort('joined_at')}
            />
            <TableHead className="w-12">
              <span className="sr-only">{t('teams.roster.columns.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((player) => (
            <TableRow key={player.roster_id}>
              <TableCell>
                <span className="flex items-center gap-3">
                  <PlayerAvatar player={player} />
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2 font-medium">
                      {player.full_name}
                      {player.is_captain && (
                        <Badge variant="secondary">{t('teams.roster.captain')}</Badge>
                      )}
                    </span>
                    <span className="tabular text-xs text-muted-foreground">
                      {player.member_id}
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
              <TableCell className="tabular text-right">{player.matches_played}</TableCell>
              <TableCell className="tabular text-right">{player.matches_won}</TableCell>
              <TableCell className="tabular text-right">
                {formatWinRate(player.matches_won, player.matches_played)}
              </TableCell>
              <TableCell className="tabular text-right">{player.total_points}</TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(player.joined_at)}
              </TableCell>
              <TableCell>
                <PlayerActionsMenu player={player} {...actions} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
