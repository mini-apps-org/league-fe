import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

import { ArrowLeft, Search, TriangleAlert } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { MatchSide, TeamMatch } from '@/modules/match';
import {
  getFinalResult,
  getPlayDayPollInterval,
  getPutUpPath,
  isMissingTeamMatch,
  matchQueries,
  PlayDayFinalResult,
  PlayDayOnboard,
  PlayDayScoreboard,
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

const FIRST_ORDER = 1;

// The night: who plays whom and the coin flip until the first put-up is saved, then the
// scoreboard of the five matches, and the final result once it is published.
const TeamMatchNight = ({ teamMatch }: TeamMatchNightProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const updateFirstPutUp = useUpdateFirstPutUp();
  const isCoinFlipPending = teamMatch.put_up_order === null;

  const handleContinue = async (side: MatchSide) => {
    try {
      await updateFirstPutUp.mutateAsync({
        teamMatchId: teamMatch.id,
        input: { first_put_up_side: side },
      });
      await navigate(getPutUpPath(teamMatch.id, FIRST_ORDER));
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

  const finalResult = getFinalResult(teamMatch);
  let content: ReactNode = <PlayDayScoreboard teamMatch={teamMatch} />;
  if (finalResult) {
    content = <PlayDayFinalResult teamMatch={teamMatch} finalResult={finalResult} />;
  } else if (isCoinFlipPending) {
    content = (
      <PlayDayOnboard
        teamMatch={teamMatch}
        isPending={updateFirstPutUp.isPending}
        onContinue={handleContinue}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 md:max-w-3xl">
      {finalResult && (
        <Button asChild variant="ghost" size="sm" className="self-start">
          <Link to={ROUTES.HOME}>
            <ArrowLeft aria-hidden />
            {t('match.night.backToSchedule')}
          </Link>
        </Button>
      )}
      <div className="flex flex-col gap-1">
        <PageTitle>{finalResult ? t('match.night.final.title') : t('match.title')}</PageTitle>
        <p className="text-sm text-muted-foreground">
          {t('match.night.weekAt', {
            week: teamMatch.week_no,
            date: formatFixtureDateTime(teamMatch.scheduled_at),
          })}
        </p>
      </div>

      {content}
    </div>
  );
};

export const TeamMatchPage = () => {
  const { t } = useTranslation();
  const { id: teamMatchId = '' } = useParams();
  const teamMatchQuery = useTeamMatch(teamMatchId, { refetchInterval: getPlayDayPollInterval });
  const isTeamMatchPending = teamMatchQuery.isPending;
  const isTeamMatchError = teamMatchQuery.isError;
  const isTeamMatchNotFound = isTeamMatchError && isMissingTeamMatch(teamMatchQuery.error);

  if (isTeamMatchPending) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4" aria-busy>
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-22 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isTeamMatchNotFound) {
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

  if (isTeamMatchError) {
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
