import { useTranslation } from 'react-i18next';
import { generatePath, Link, useParams, useSearchParams } from 'react-router';

import { ArrowLeft, Search, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getFirstPutUpSide,
  getMatchOrder,
  getTeamNameBySide,
  isMissingTeamMatch,
  PutUpStage,
  useTeamMatch,
} from '@/modules/match';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';

// Every phone on this page waits on another one: the put-up lock, and the player match the
// lock holder's Confirm creates.
const PUT_UP_POLL_MS = 2_000;

// Who puts up first comes from the team match's put_up_order, which the coin flip's save put
// in the query cache: nothing is kept on the phone, so a re-flip on another phone shows here
// on the next load.
export const TeamMatchPutUpPage = () => {
  const { t } = useTranslation();
  const { id: teamMatchId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const matchOrder = getMatchOrder(searchParams.get('order'));
  const teamMatchQuery = useTeamMatch(teamMatchId, { refetchInterval: PUT_UP_POLL_MS });
  const nightPath = generatePath(ROUTES.TEAM_MATCH, { id: teamMatchId });

  if (teamMatchQuery.isPending) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4" aria-busy>
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-22 w-full" />
      </div>
    );
  }

  if (teamMatchQuery.isError && isMissingTeamMatch(teamMatchQuery.error)) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('putUp.title', { n: matchOrder })}</PageTitle>
        <StateCard
          icon={Search}
          title={t('match.night.notFoundTitle')}
          body={t('match.night.notFoundBody')}
          action={
            <Button asChild variant="outline">
              <Link to={ROUTES.HOME}>
                <ArrowLeft aria-hidden />
                {t('match.night.backToSchedule')}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (teamMatchQuery.isError) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('putUp.title', { n: matchOrder })}</PageTitle>
        <StateCard
          icon={TriangleAlert}
          tone="destructive"
          title={t('match.night.errorTitle')}
          body={t('match.night.errorBody')}
          action={
            <Button
              variant="outline"
              onClick={async () => {
                await teamMatchQuery.refetch();
              }}
            >
              {t('common.retry')}
            </Button>
          }
        />
      </div>
    );
  }

  const teamMatch = teamMatchQuery.data;
  const firstPutUpSide = getFirstPutUpSide(teamMatch, matchOrder);

  if (firstPutUpSide === null) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('putUp.title', { n: matchOrder })}</PageTitle>
        <StateCard
          icon={TriangleAlert}
          title={t('putUp.notFlippedTitle')}
          body={t('putUp.notFlippedBody')}
          action={
            <Button asChild variant="outline">
              <Link to={nightPath}>
                <ArrowLeft aria-hidden />
                {t('putUp.backToNight')}
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-center">
          <Button asChild variant="ghost" size="sm" className="shrink-0">
            <Link to={nightPath} aria-label={t('putUp.backToNight')}>
              <ArrowLeft aria-hidden />
            </Link>
          </Button>
          <PageTitle>{t('putUp.title', { n: matchOrder })}</PageTitle>
        </div>
        <p className="text-sm font-semibold text-primary-text">
          {t('putUp.teamFirst', { team: getTeamNameBySide(teamMatch, firstPutUpSide) })}
        </p>
      </div>
      <PutUpStage teamMatch={teamMatch} matchOrder={matchOrder} firstSide={firstPutUpSide} />
    </div>
  );
};
