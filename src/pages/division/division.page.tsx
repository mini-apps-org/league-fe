import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';

import { ArrowLeft, Plus, Search, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useHasPermission } from '@/modules/auth';
import type { Division } from '@/modules/division';
import {
  DivisionEditDrawer,
  DivisionHeader,
  DivisionSettings,
  DivisionTeams,
  SameNightNote,
  useDivision,
} from '@/modules/division';
import { getSessionSchedulePath } from '@/modules/session';
import { TeamCreateDrawer, TeamsTableSkeleton } from '@/modules/team';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';
import { useIsMobile } from '@/shared/hooks/useMobile';
import { ERROR_CODE } from '@/shared/types/errors';
import { isApiError, isNotFoundError } from '@/shared/utils/errors';

const SETTINGS_SKELETON_CELLS = 4;

type DivisionDrawer = 'edit' | 'createTeam';

// league-be answers a malformed id with 400001 and an unknown one with 404001: either way the
// link points at no division.
const isMissingDivision = (err: unknown): boolean => {
  return isNotFoundError(err) || (isApiError(err) && err.code === ERROR_CODE.VALIDATION_FAILED);
};

const DivisionPageSkeleton = () => {
  return (
    <div className="flex flex-col gap-6" aria-busy>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: SETTINGS_SKELETON_CELLS }, (_, index) => {
          return <Skeleton key={index} className="h-18" />;
        })}
      </div>
      <TeamsTableSkeleton />
    </div>
  );
};

interface DivisionDetailsProps {
  division: Division;
}

// One division: its settings at a glance, the other divisions on its night, and its teams. The
// page keys it by id, so moving to another division (a same-night link, Back) starts it afresh:
// an open drawer or a team selection never carries over to the wrong division.
const DivisionDetails = ({ division }: DivisionDetailsProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const canReadSchedule = useHasPermission('schedule.read');
  const canUpdate = useHasPermission('division.update');
  const canCreateTeam = useHasPermission('team.create');
  const [drawer, setDrawer] = useState<DivisionDrawer | null>(null);

  const openDrawer = (kind: DivisionDrawer) => {
    return () => {
      setDrawer(kind);
    };
  };

  const closeDrawer = () => {
    setDrawer(null);
  };

  const handleCreateTeam = canCreateTeam ? openDrawer('createTeam') : undefined;

  return (
    <div className="flex flex-col gap-6">
      <DivisionHeader
        division={division}
        schedulePath={
          canReadSchedule ? getSessionSchedulePath(division.session_id, division.id) : undefined
        }
        onEdit={canUpdate ? openDrawer('edit') : undefined}
        onCreateTeam={handleCreateTeam}
      />
      <DivisionSettings division={division} />
      {isMobile && handleCreateTeam !== undefined && (
        <Button onClick={handleCreateTeam}>
          <Plus aria-hidden />
          {t('teams.create.open')}
        </Button>
      )}
      <SameNightNote division={division} />
      <DivisionTeams division={division} onCreateTeam={handleCreateTeam} />

      {drawer === 'edit' && <DivisionEditDrawer division={division} onClose={closeDrawer} />}
      {drawer === 'createTeam' && (
        <TeamCreateDrawer defaultDivisionId={division.id} isDivisionLocked onClose={closeDrawer} />
      )}
    </div>
  );
};

export const DivisionPage = () => {
  const { t } = useTranslation();
  const { id: divisionId = '' } = useParams();
  const divisionQuery = useDivision(divisionId);

  if (divisionQuery.isPending) {
    return <DivisionPageSkeleton />;
  }

  if (divisionQuery.isError && isMissingDivision(divisionQuery.error)) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('divisions.detail.title')}</PageTitle>
        <StateCard
          icon={Search}
          title={t('divisions.detail.notFoundTitle')}
          body={t('divisions.detail.notFoundBody')}
          action={
            <Button asChild variant="outline">
              <Link to={ROUTES.ADMIN_DIVISIONS}>
                <ArrowLeft aria-hidden />
                {t('divisions.detail.backToDivisions')}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (divisionQuery.isError) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('divisions.detail.title')}</PageTitle>
        <StateCard
          icon={TriangleAlert}
          tone="destructive"
          title={t('divisions.detail.errorTitle')}
          body={t('divisions.list.errorBody')}
          action={
            <Button
              variant="outline"
              onClick={async () => {
                await divisionQuery.refetch();
              }}
            >
              {t('common.retry')}
            </Button>
          }
        />
      </div>
    );
  }

  return <DivisionDetails key={divisionQuery.data.id} division={divisionQuery.data} />;
};
