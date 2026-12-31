import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Pencil, Trash2 } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PermissionGate } from '@/modules/auth';
import { SortableTableHead } from '@/shared/components/data-table/SortableTableHead';
import { getSortDirection } from '@/shared/utils/sort';

import { useDivisionLabels } from '../hooks/useDivisionLabels';
import type { Division } from '../services/division.type';
import {
  type DivisionSortField,
  type DivisionSortOption,
  getNextDivisionSort,
} from '../utils/division-filters';
import { isDivisionFull } from '../utils/division-nights';
import { getDivisionPath } from '../utils/division-paths';
import { DivisionStatusBadge } from './DivisionStatusBadge';
import { DivisionTeamsFill } from './DivisionTeamsFill';

interface SlotsNoteProps {
  division: Division;
}

// Under the name: "Full", or how many team slots are still open. Nothing without a limit.
const SlotsNote = ({ division }: SlotsNoteProps) => {
  const { t } = useTranslation();

  if (division.max_teams === null) {
    return null;
  }

  return (
    <span className="text-xs text-muted-foreground">
      {isDivisionFull(division)
        ? t('divisions.list.full')
        : t('divisions.list.slotsOpen', { count: division.max_teams - division.team_count })}
    </span>
  );
};

interface DivisionsTableProps {
  divisions: Division[];
  sort: DivisionSortOption;
  onSortChange: (sort: DivisionSortOption) => void;
  onEdit: (division: Division) => void;
  onDelete: (division: Division) => void;
}

export const DivisionsTable = ({
  divisions,
  sort,
  onSortChange,
  onEdit,
  onDelete,
}: DivisionsTableProps) => {
  const { t } = useTranslation();
  const { getFormatLabel, getNightLabel } = useDivisionLabels();

  const handleSort = (field: DivisionSortField) => {
    return () => {
      onSortChange(getNextDivisionSort(sort, field));
    };
  };

  return (
    <div className="rounded-card border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <SortableTableHead
              label={t('divisions.list.columns.division')}
              direction={getSortDirection(sort, 'name')}
              onSort={handleSort('name')}
            />
            <TableHead>{t('divisions.list.columns.format')}</TableHead>
            <SortableTableHead
              label={t('divisions.list.columns.night')}
              direction={getSortDirection(sort, 'play_day')}
              onSort={handleSort('play_day')}
            />
            <SortableTableHead
              label={t('divisions.list.columns.teams')}
              direction={getSortDirection(sort, 'team_count')}
              onSort={handleSort('team_count')}
            />
            <TableHead>{t('divisions.list.columns.rosterRules')}</TableHead>
            <SortableTableHead
              label={t('divisions.list.columns.status')}
              direction={getSortDirection(sort, 'status')}
              onSort={handleSort('status')}
            />
            <TableHead className="w-24">
              <span className="sr-only">{t('divisions.list.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {divisions.map((division) => (
            <TableRow key={division.id}>
              <TableCell>
                <span className="flex flex-col">
                  <Link
                    to={getDivisionPath(division.id)}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {division.name}
                  </Link>
                  <SlotsNote division={division} />
                </span>
              </TableCell>
              <TableCell>{getFormatLabel(division.format)}</TableCell>
              <TableCell>
                <span className="flex flex-col">
                  <span>{getNightLabel(division.play_day)}</span>
                  {division.start_time !== null && (
                    <span className="tabular text-xs text-muted-foreground">
                      {t('divisions.list.startsAt', { time: division.start_time })}
                    </span>
                  )}
                </span>
              </TableCell>
              <TableCell>
                <DivisionTeamsFill division={division} />
              </TableCell>
              <TableCell className="tabular text-muted-foreground">
                {t('divisions.list.rosterRules', {
                  min: division.roster_min_players,
                  max: division.roster_max_players,
                  cap: division.skill_level_cap,
                })}
              </TableCell>
              <TableCell>
                <DivisionStatusBadge status={division.status} />
              </TableCell>
              <TableCell>
                <span className="flex justify-end gap-1">
                  <PermissionGate required="division.update">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('divisions.list.editLabel', { name: division.name })}
                      onClick={() => {
                        onEdit(division);
                      }}
                    >
                      <Pencil aria-hidden />
                    </Button>
                  </PermissionGate>
                  <PermissionGate required="division.delete">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('divisions.list.deleteLabel', { name: division.name })}
                      onClick={() => {
                        onDelete(division);
                      }}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </PermissionGate>
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
