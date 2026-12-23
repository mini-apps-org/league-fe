import { useTranslation } from 'react-i18next';
import { generatePath, Link, useNavigate, useParams } from 'react-router';

import { ArrowLeft, Search, TriangleAlert, Users } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsSuperAdmin } from '@/modules/auth';
import type { MatchSide } from '@/modules/match';
import {
  ForfeitResultCard,
  getMatchOrder,
  getMatchSetup,
  getPlayerMatch,
  getPutUpPath,
  isMissingTeamMatch,
  isSubmittedBySide,
  LiveScorekeeper,
  ScoreResetNotice,
  useTeamMatch,
} from '@/modules/match';
import { PageTitle } from '@/shared/components/PageTitle';
import { StateCard } from '@/shared/components/StateCard';
import { ROUTES } from '@/shared/constants';

const LAST_MATCH_ORDER = 5;
// The other team may reset the match: the page checks the team match this often. A reset is
// refused once a result is sent (409014), so the polling stops when the viewer's team has sent,
// and never starts for a viewer on neither roster.
const LIVE_POLL_MS = 3_000;

// One team scores Match `order` rack by rack on its own phone and sends its result, then goes
// back to put-up for the next match, which opens once both teams' results are in.
export const TeamMatchLivePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: teamMatchId = '', order } = useParams();
  const isSuperAdmin = useIsSuperAdmin();
  const matchOrder = getMatchOrder(order ?? null);
  const teamMatchQuery = useTeamMatch(teamMatchId, {
    refetchInterval: (teamMatch) => {
      const sentMatch = teamMatch ? getPlayerMatch(teamMatch, matchOrder) : null;
      const sentSide = teamMatch?.viewer_side;

      // A viewer on neither roster can't send a result, so nothing would stop the polling.
      if (!sentSide) {
        return false;
      }

      return sentMatch && isSubmittedBySide(sentMatch, sentSide) ? false : LIVE_POLL_MS;
    },
  });
  const putUpPath = getPutUpPath(teamMatchId, matchOrder);
  const nightPath = generatePath(ROUTES.TEAM_MATCH, { id: teamMatchId });

  const backToPutUp = (
    <Button asChild variant="outline" className="self-start">
      <Link to={putUpPath}>
        <ArrowLeft aria-hidden />
        {t('liveScoring.backToPutUp')}
      </Link>
    </Button>
  );

  if (teamMatchQuery.isPending) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4" aria-busy>
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-60 w-full" />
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
  const playerMatch = getPlayerMatch(teamMatch, matchOrder);
  const setup = playerMatch === null ? null : getMatchSetup(playerMatch);
  // A SUPER_ADMIN on neither roster scores as home; league-be still takes the team from the
  // caller's roster, so their Confirm is refused.
  const viewerSide: MatchSide | null = teamMatch.viewer_side ?? (isSuperAdmin ? 'HOME' : null);

  const handleSubmitted = async () => {
    await navigate(
      matchOrder < LAST_MATCH_ORDER ? getPutUpPath(teamMatchId, matchOrder + 1) : nightPath,
    );
  };

  const handleReset = async () => {
    await navigate(putUpPath);
  };

  let content = null;

  if (!playerMatch && teamMatch.last_reset?.match_order === matchOrder) {
    content = <ScoreResetNotice teamMatch={teamMatch} lastReset={teamMatch.last_reset} />;
  } else if (playerMatch && playerMatch.outcome !== 'PLAYED') {
    content = <ForfeitResultCard teamMatch={teamMatch} playerMatch={playerMatch} />;
  } else if (!playerMatch || !setup) {
    content = (
      <StateCard
        icon={Users}
        title={t('liveScoring.notPutUpTitle', { n: matchOrder })}
        body={t('liveScoring.notPutUpBody')}
      />
    );
  } else if (viewerSide === null) {
    content = (
      <StateCard
        icon={Users}
        title={t('liveScoring.notPlayerTitle')}
        body={t('liveScoring.notPlayerBody')}
      />
    );
  } else {
    content = (
      <LiveScorekeeper
        teamMatch={teamMatch}
        playerMatch={playerMatch}
        setup={setup}
        viewerSide={viewerSide}
        onSubmitted={handleSubmitted}
        onReset={handleReset}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-col gap-1">
        <PageTitle>{t('putUp.title', { n: matchOrder })}</PageTitle>
      </div>
      {content}
      {backToPutUp}
    </div>
  );
};
