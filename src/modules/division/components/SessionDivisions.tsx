import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Layers, Plus, Search, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useHasPermission } from '@/modules/auth';
import type { Session } from '@/modules/session';
import { TeamsTableSkeleton } from '@/modules/team';
import { StateCard } from '@/shared/components/StateCard';
import { useIsMobile } from '@/shared/hooks/useMobile';

import type { DivisionFilters } from '../hooks/useDivisionFilters';
import { useDivisions } from '../services/division.hook';
import type { Division } from '../services/division.type';
import {
  type DivisionSortOption,
  getVisibleDivisions,
  SESSION_DIVISIONS_LIMIT,
} from '../utils/division-filters';
import { DivisionCards } from './DivisionCards';
import { DivisionDeleteDrawer } from './DivisionDeleteDrawer';
import { DivisionEditDrawer } from './DivisionEditDrawer';
import { DivisionsTable } from './DivisionsTable';
import { DivisionsToolbar } from './DivisionsToolbar';
import { WeekStrip } from './WeekStrip';

interface SessionDivisionsProps {
  session: Session;
  filters: DivisionFilters;
  onCreate: () => void;
}

type DivisionDrawer = { kind: 'edit'; division: Division } | { kind: 'delete'; division: Division };

// One session's divisions: the week strip over the whole session, then the searched, filtered
// and sorted rows. The session is loaded in one page, so everything after the fetch is local.
export const SessionDivisions = ({ session, filters, onCreate }: SessionDivisionsProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canCreate = useHasPermission('division.create');
  const [drawer, setDrawer] = useState<DivisionDrawer | null>(null);
  const { params, hasFilters, setFilter, clearFilters } = filters;
  const divisionsQuery = useDivisions({ session_id: session.id, limit: SESSION_DIVISIONS_LIMIT });
  // A handful of divisions per session, so filtering on every render costs nothing.
  const visibleDivisions = getVisibleDivisions(divisionsQuery.data ?? [], params);

  if (divisionsQuery.isPending) {
    return (
      <>
        <DivisionsToolbar filters={filters} disabled />
        <TeamsTableSkeleton />
      </>
    );
  }

  if (divisionsQuery.isError) {
    return (
      <StateCard
        icon={TriangleAlert}
        tone="destructive"
        title={t('divisions.list.errorTitle')}
        body={t('divisions.list.errorBody')}
        action={
          <Button
            variant="outline"
            onClick={async () => {
              await divisionsQuery.refetch();
            }}
          >
            {t('common.retry')}
          </Button>
        }
      />
    );
  }

  if (divisionsQuery.data.length === 0) {
    return (
      <StateCard
        icon={Layers}
        title={t('divisions.list.emptyTitle', { session: session.name })}
        body={t('divisions.list.emptyBody')}
        action={
          canCreate && (
            <Button onClick={onCreate}>
              <Plus aria-hidden />
              {t('divisions.create.open')}
            </Button>
          )
        }
      />
    );
  }

  const handleSortChange = (sort: DivisionSortOption) => {
    setFilter('sort', sort);
  };

  const handleEdit = (division: Division) => {
    setDrawer({ kind: 'edit', division });
  };

  const handleDelete = (division: Division) => {
    setDrawer({ kind: 'delete', division });
  };

  const closeDrawer = () => {
    setDrawer(null);
  };

  return (
    <>
      <WeekStrip divisions={divisionsQuery.data} />
      <DivisionsToolbar filters={filters} disabled={false} />

      {visibleDivisions.length === 0 && (
        <StateCard
          icon={Search}
          title={t('divisions.list.noMatchesTitle')}
          body={t('divisions.list.noMatchesBody')}
          action={
            <Button variant="outline" onClick={clearFilters}>
              {t('divisions.filters.clear')}
            </Button>
          }
        />
      )}

      {visibleDivisions.length > 0 && (
        <>
          {isMobile ? (
            <DivisionCards divisions={visibleDivisions} />
          ) : (
            <DivisionsTable
              divisions={visibleDivisions}
              sort={params.sort}
              onSortChange={handleSortChange}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          <p className="tabular text-sm text-muted-foreground">
            {hasFilters
              ? t('divisions.list.showingInSession', {
                  shown: visibleDivisions.length,
                  total: divisionsQuery.data.length,
                  session: session.name,
                })
              : t('divisions.list.allInSession', {
                  count: divisionsQuery.data.length,
                  session: session.name,
                })}
          </p>
        </>
      )}

      {drawer?.kind === 'edit' && (
        <DivisionEditDrawer division={drawer.division} onClose={closeDrawer} />
      )}
      {drawer?.kind === 'delete' && (
        <DivisionDeleteDrawer
          division={drawer.division}
          onClose={closeDrawer}
          onDeleted={closeDrawer}
        />
      )}
    </>
  );
};
