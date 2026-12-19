import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

import { ArrowLeft, Search, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { MatchSide, TeamMatch } from '@/modules/match';
import {
  CoinFlip,
  getTeamNameBySide,
  isMissingTeamMatch,
  matchQueries,
  useTeamMatch,
  useUpdateFirstPutUp,
} from '@/modules/match';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';
import { isConflictError, messageFor } from '@/shared/utils/errors';
import { formatFixtureDateTime } from '@/shared/utils/format';

interface TeamMatchNightProps {
  teamMatch: TeamMatch;
}

// The night before put-up: who plays whom, then the coin flip until the first put-up is
// saved, then the put-up order of the five matches.
const TeamMatchNight = ({ teamMatch }: TeamMatchNightProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const updateFirstPutUp = useUpdateFirstPutUp();
  const putUpPath = `${generatePath(ROUTES.TEAM_MATCH_PUT_UP, { id: teamMatch.id })}?order=1`;

  const handleContinue = async (side: MatchSide) => {
    try {
      await updateFirstPutUp.mutateAsync({
        teamMatchId: teamMatch.id,
        input: { first_put_up_side: side },
      });
      await navigate(putUpPath);
    } catch (err) {
      toast.error(messageFor(err));

      // Put-up has begun on another phone: show the order that stands.
      if (isConflictError(err)) {
        await queryClient.invalidateQueries({
          queryKey: matchQueries.teamMatch(teamMatch.id).queryKey,
        });
      }
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1">
        <PageTitle>{t('match.title')}</PageTitle>
        <p className="text-sm text-muted-foreground">
          {t('match.night.weekAt', {
            week: teamMatch.week_no,
            date: formatFixtureDateTime(teamMatch.scheduled_at),
          })}
        </p>
      </div>

      <div className="flex flex-col gap-2 rounded-sheet border border-line bg-card p-3.5">
        <p className="flex items-center gap-2.5">
          <span className="w-12 text-xs text-muted-foreground">{t('match.night.home')}</span>
          <span className="font-semibold">{teamMatch.home_team_name}</span>
        </p>
        <p className="flex items-center gap-2.5">
          <span className="w-12 text-xs text-muted-foreground">{t('match.night.away')}</span>
          <span className="font-semibold">{teamMatch.away_team_name}</span>
        </p>
      </div>

      {teamMatch.put_up_order === null ? (
        <CoinFlip
          homeName={teamMatch.home_team_name}
          awayName={teamMatch.away_team_name}
          isSaving={updateFirstPutUp.isPending}
          onContinue={handleContinue}
        />
      ) : (
        <>
          <section
            aria-labelledby="put-up-order-title"
            className="flex flex-col gap-3 rounded-sheet border border-line bg-card p-4"
          >
            <h2 id="put-up-order-title" className="text-[17px] font-semibold">
              {t('match.night.putUpOrderTitle')}
            </h2>
            <ol className="flex flex-col gap-2 text-sm">
              {teamMatch.put_up_order.map((side, index) => (
                <li key={index}>
                  {t('match.night.matchPutsUpFirst', {
                    n: index + 1,
                    team: getTeamNameBySide(teamMatch, side),
                  })}
                </li>
              ))}
            </ol>
          </section>
          <Button asChild size="lg" className="w-full">
            <Link to={putUpPath}>{t('match.night.goToPutUp')}</Link>
          </Button>
        </>
      )}
    </div>
  );
};

export const TeamMatchPage = () => {
  const { t } = useTranslation();
  const { id: teamMatchId = '' } = useParams();
  const teamMatchQuery = useTeamMatch(teamMatchId);

  if (teamMatchQuery.isPending) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4" aria-busy>
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-22 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (teamMatchQuery.isError && isMissingTeamMatch(teamMatchQuery.error)) {
    return (
      <div className="flex flex-col gap-5">
        <PageTitle>{t('match.title')}</PageTitle>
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
        <PageTitle>{t('match.title')}</PageTitle>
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

  return <TeamMatchNight key={teamMatchQuery.data.id} teamMatch={teamMatchQuery.data} />;
};
