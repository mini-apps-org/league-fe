import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Pencil, Trash2 } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import {
  type Column,
  DataTable,
  DataTableProvider,
  type EmptyCopy,
  getInfiniteRows,
  type RowAction,
  TableToolbar,
  useDataTable,
} from '@/shared/components/data-table';
import { formatDate } from '@/shared/utils/format';
import { DEFAULT_PAGE_SIZE } from '@/shared/utils/paging';

import { getTeamListParams, TEAM_SORTS, useTeamTableState } from '../hooks/useTeamTableState';
import { useRoster } from '../services/roster.hook';
import { useTeams } from '../services/team.hook';
import type { Team } from '../services/team.type';
import { getTeamPath } from '../utils/team-paths';
import { BulkDeleteDrawer } from './BulkDeleteDrawer';
import { type BulkDeleteOutcome, BulkDeleteResult } from './BulkDeleteResult';
import { CaptainBadge } from './CaptainBadge';
import { TeamCard } from './TeamCard';
import { TeamDeleteDrawer } from './TeamDeleteDrawer';
import { TeamEditDrawer } from './TeamEditDrawer';
import { TeamFilterSelects } from './TeamFilterSelects';

type TeamsDrawer =
  { kind: 'edit'; team: Team } | { kind: 'delete'; team: Team } | { kind: 'bulkDelete' };

interface TeamsListProps {
  fixedDivisionId?: string;
  empty: EmptyCopy;
}

interface TeamsListDrawersProps {
  teams: Team[];
  divisionId: string;
  drawer: TeamsDrawer | null;
  onClose: () => void;
}

interface BulkDeleteButtonProps {
  onClick: () => void;
}

const BulkDeleteButton = ({ onClick }: BulkDeleteButtonProps) => {
  const { t } = useTranslation();
  const { selection } = useDataTable();

  return (
    <Button variant="destructive" onClick={onClick}>
      {t('teams.bulk.delete', { count: selection.selectedIds.size })}
    </Button>
  );
};

// Inside the provider, so the bulk delete can read and reset the selection.
const TeamsListDrawers = ({ teams, divisionId, drawer, onClose }: TeamsListDrawersProps) => {
  const { selection } = useDataTable();
  const [bulkOutcome, setBulkOutcome] = useState<BulkDeleteOutcome | null>(null);
  const editingTeam = drawer?.kind === 'edit' ? drawer.team : null;

  const captainRosterQuery = useRoster(editingTeam?.id ?? '', {
    division_id: editingTeam === null ? '' : divisionId,
    sort: 'joined_at',
    limit: DEFAULT_PAGE_SIZE,
  });
  const captainCandidates = captainRosterQuery.data?.pages.flatMap((page) => page.data) ?? [];

  const handleBulkDeleted = (outcome: BulkDeleteOutcome): void => {
    setBulkOutcome(outcome);
    selection.replace(outcome.failures.map((failure) => failure.id));
    onClose();
  };

  return (
    <>
      {bulkOutcome !== null && (
        <BulkDeleteResult
          outcome={bulkOutcome}
          onDismiss={() => {
            setBulkOutcome(null);
          }}
        />
      )}
      {drawer?.kind === 'edit' && (
        <TeamEditDrawer
          team={drawer.team}
          captainCandidates={captainCandidates}
          onClose={onClose}
        />
      )}
      {drawer?.kind === 'delete' && (
        <TeamDeleteDrawer team={drawer.team} onClose={onClose} onDeleted={onClose} />
      )}
      {drawer?.kind === 'bulkDelete' && (
        <BulkDeleteDrawer
          teams={teams.filter((team) => selection.selectedIds.has(team.id))}
          onClose={onClose}
          onDeleted={handleBulkDeleted}
        />
      )}
    </>
  );
};

export const TeamsList = ({ fixedDivisionId, empty }: TeamsListProps) => {
  const { t } = useTranslation();
  const canUpdate = useHasPermission('team.update');
  const canDelete = useHasPermission('team.delete');
  const tableState = useTeamTableState(fixedDivisionId);
  const listParams = getTeamListParams(tableState, fixedDivisionId);
  const tableRows = getInfiniteRows(useTeams(listParams));
  const [drawer, setDrawer] = useState<TeamsDrawer | null>(null);

  const rowActions: RowAction<Team>[] = [
    {
      id: 'edit',
      icon: Pencil,
      isVisible: canUpdate,
      getLabel: (team) => {
        return t('teams.edit.action', { name: team.name });
      },
      onSelect: (team) => {
        setDrawer({ kind: 'edit', team });
      },
    },
    {
      id: 'delete',
      icon: Trash2,
      tone: 'destructive',
      isVisible: canDelete,
      getLabel: (team) => {
        return t('teams.delete.action', { name: team.name });
      },
      onSelect: (team) => {
        setDrawer({ kind: 'delete', team });
      },
    },
  ];

  const columns: Column<Team>[] = [
    {
      id: 'team',
      header: t('teams.list.columns.team'),
      sortKey: 'name',
      cell: (team) => (
        <span className="flex items-center gap-3">
          <span className="tabular rounded-chip bg-muted px-2 py-0.5 text-xs">
            {team.team_code}
          </span>
          <Link
            to={getTeamPath(team.id)}
            className="font-medium text-foreground hover:text-primary-text hover:underline"
          >
            {team.name}
          </Link>
        </span>
      ),
    },
    {
      id: 'captain',
      header: t('teams.list.columns.captain'),
      cell: (team) => <CaptainBadge hasCaptain={team.captain_player_id !== null} />,
    },
    {
      id: 'created',
      header: t('teams.list.columns.created'),
      sortKey: 'created_at',
      firstSortDirection: 'descending',
      className: 'text-muted-foreground',
      cell: (team) => formatDate(team.created_at),
    },
  ];

  const sortOptions = TEAM_SORTS.map((sort) => {
    return { value: sort, label: t(`teams.sort.${sort}`) };
  });

  const bulkDeleteButton = (
    <BulkDeleteButton
      onClick={() => {
        setDrawer({ kind: 'bulkDelete' });
      }}
    />
  );

  return (
    <DataTableProvider state={tableState} tableId="teams" hasCards>
      <div className="flex flex-col gap-4">
        <TableToolbar
          searchPlaceholder={t('teams.filters.search')}
          filters={<TeamFilterSelects hasDivisionFilter={fixedDivisionId === undefined} />}
          sortOptions={sortOptions}
        />
        <DataTable
          tableRows={tableRows}
          columns={columns}
          empty={empty}
          rowActions={rowActions}
          selection={canDelete ? { bulkActions: bulkDeleteButton } : undefined}
          getRowId={(team) => team.id}
          getRowLabel={(team) => team.name}
          getRowHref={(team) => team.id}
          renderCard={(team) => <TeamCard team={team} />}
        />
        <TeamsListDrawers
          teams={tableRows.rows}
          divisionId={listParams.division_id}
          drawer={drawer}
          onClose={() => {
            setDrawer(null);
          }}
        />
      </div>
    </DataTableProvider>
  );
};
