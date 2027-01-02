import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';

import { CalendarDays, Pencil, Trash2 } from '@/components/icons';
import { useHasPermission } from '@/modules/auth';
import {
  type Column,
  DataTable,
  DataTableProvider,
  type EmptyCopy,
  type FilterChip,
  FilterChips,
  FilterSelect,
  getPagedRows,
  type RowAction,
  TableToolbar,
} from '@/shared/components/data-table';
import { formatDateRange } from '@/shared/utils/format';

import { getSessionListParams, type SessionTableState } from '../hooks/useSessionTableState';
import { useSessionPage } from '../services/session.hook';
import type { Session } from '../services/session.type';
import { SESSION_SORTS, SESSION_STATUSES, SESSION_TYPES } from '../utils/session-filters';
import { getSessionPath, getSessionSchedulePath } from '../utils/session-paths';
import { SessionCard } from './SessionCard';
import { SessionStatusBadge } from './SessionStatusBadge';

interface SessionsListProps {
  tableState: SessionTableState;
  // Newest first, for the Year filter.
  sessionYears: number[];
  empty: EmptyCopy;
  onEdit: (session: Session) => void;
  onDelete: (session: Session) => void;
}

export const SessionsList = ({
  tableState,
  sessionYears,
  empty,
  onEdit,
  onDelete,
}: SessionsListProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const canReadSchedule = useHasPermission('schedule.read');
  const canUpdate = useHasPermission('session.update');
  const canDelete = useHasPermission('session.delete');
  const listParams = getSessionListParams(tableState);
  const limit = tableState.params.pageSize;
  const pageQuery = useSessionPage(listParams, { cursor: tableState.paging.cursor, limit });
  // Cached: the same key as page one, which carries the filtered total.
  const firstPageQuery = useSessionPage(listParams, { limit });
  const { q, filters } = tableState.params;

  const getSessionHref = (session: Session): string => {
    return canReadSchedule ? getSessionSchedulePath(session.id) : getSessionPath(session.id);
  };

  const columns: Column<Session>[] = [
    {
      id: 'name',
      header: t('admin.sessions.columns.name'),
      sortKey: 'name',
      cell: (session) => (
        <>
          <Link to={getSessionHref(session)} className="font-semibold hover:underline">
            {session.name}
          </Link>
          <span className="block text-xs text-muted-foreground">
            {session.week_count > 0
              ? t('admin.sessions.weeksScheduled', { count: session.week_count })
              : t('admin.sessions.noWeeks')}
          </span>
        </>
      ),
    },
    {
      id: 'type',
      header: t('admin.sessions.columns.type'),
      hideBelow: 'lg',
      cell: (session) => t(`admin.sessions.type.${session.session_type}`),
    },
    {
      id: 'year',
      header: t('admin.sessions.columns.year'),
      sortKey: 'session_year',
      firstSortDirection: 'descending',
      hideBelow: 'lg',
      className: 'tabular',
      cell: (session) => session.session_year,
    },
    {
      id: 'dates',
      header: t('admin.sessions.columns.dates'),
      sortKey: 'starts_on',
      firstSortDirection: 'descending',
      className: 'text-muted-foreground',
      cell: (session) => formatDateRange(session.starts_on, session.ends_on),
    },
    {
      id: 'status',
      header: t('admin.sessions.columns.status'),
      cell: (session) => <SessionStatusBadge status={session.status} />,
    },
    {
      id: 'active',
      header: t('admin.sessions.columns.active'),
      cell: (session) =>
        session.is_active ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-text">
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            {t('admin.sessions.active')}
          </span>
        ) : (
          <span className="text-muted-foreground">
            <span aria-hidden>—</span>
            <span className="sr-only">{t('admin.sessions.inactive')}</span>
          </span>
        ),
    },
  ];

  const rowActions: RowAction<Session>[] = [
    {
      id: 'schedule',
      icon: CalendarDays,
      isVisible: canReadSchedule,
      getLabel: (session) => t('schedule.openLabel', { name: session.name }),
      onSelect: async (session) => {
        await navigate(getSessionSchedulePath(session.id));
      },
    },
    {
      id: 'edit',
      icon: Pencil,
      isVisible: canUpdate,
      getLabel: (session) => t('admin.sessions.editSession', { name: session.name }),
      onSelect: onEdit,
    },
    {
      id: 'delete',
      icon: Trash2,
      tone: 'destructive',
      isVisible: canDelete,
      getLabel: (session) => t('admin.sessions.deleteSession', { name: session.name }),
      onSelect: onDelete,
    },
  ];

  const chips: FilterChip[] = [
    q === '' ? null : { name: 'q', label: t('common.table.chips.search', { q }) },
    filters.type === undefined
      ? null
      : { name: 'type', label: t(`admin.sessions.type.${filters.type}`) },
    filters.year === undefined ? null : { name: 'year', label: filters.year },
    filters.status === undefined
      ? null
      : { name: 'status', label: t(`admin.sessions.status.${filters.status}`) },
  ].filter((chip) => chip !== null);

  const filterSelects = (
    <>
      <FilterSelect
        name="type"
        label={t('admin.sessions.filters.type')}
        allLabel={t('admin.sessions.filters.allTypes')}
        options={SESSION_TYPES.map((type) => ({
          value: type,
          label: t(`admin.sessions.type.${type}`),
        }))}
      />
      <FilterSelect
        name="year"
        label={t('admin.sessions.filters.year')}
        allLabel={t('admin.sessions.filters.allYears')}
        options={sessionYears.map((year) => ({ value: String(year), label: String(year) }))}
      />
      <FilterSelect
        name="status"
        label={t('admin.sessions.filters.status')}
        allLabel={t('admin.sessions.filters.allStatuses')}
        options={SESSION_STATUSES.map((status) => ({
          value: status,
          label: t(`admin.sessions.status.${status}`),
        }))}
      />
    </>
  );

  return (
    <DataTableProvider state={tableState} tableId="sessions" hasCards>
      <div className="flex flex-col gap-4">
        <TableToolbar
          searchPlaceholder={t('admin.sessions.searchPlaceholder')}
          filters={filterSelects}
          sortOptions={SESSION_SORTS.map((sort) => ({
            value: sort,
            label: t(`admin.sessions.sort.${sort}`),
          }))}
        />
        <FilterChips chips={chips} />
        <DataTable
          tableRows={getPagedRows(pageQuery, firstPageQuery)}
          columns={columns}
          empty={empty}
          rowActions={rowActions}
          getRowId={(session) => session.id}
          getRowLabel={(session) => session.name}
          getRowHref={getSessionHref}
          renderCard={(session) => <SessionCard session={session} href={getSessionHref(session)} />}
        />
      </div>
    </DataTableProvider>
  );
};
