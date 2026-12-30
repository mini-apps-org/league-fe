import { useTranslation } from 'react-i18next';
import { generatePath, Link, useNavigate, useParams } from 'react-router';

import { ArrowLeft, CloudUpload, Search, TriangleAlert, Users } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsSuperAdmin } from '@/modules/auth';
import type { MatchSide, ScoreNextStep, TeamMatch } from '@/modules/match';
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

// One team scores Match `order` rack by rack on its own phone. The result stays on the phone once
// the race is reached; then the scorekeeper goes on to the next put-up, or the night after Match 5.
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
  const isTeamMatchPending = teamMatchQuery.isPending;
  const isTeamMatchError = teamMatchQuery.isError;
  const isTeamMatchNotFound = isTeamMatchError && isMissingTeamMatch(teamMatchQuery.error);

  if (isTeamMatchPending) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4" aria-busy>
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
    );
  }

  if (isTeamMatchNotFound) {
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

  if (isTeamMatchError) {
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
  // A SUPER_ADMIN on neither roster scores as home; league-be still takes the team from the
  // caller's roster, so their result is refused.
  const viewerSide: MatchSide | null = teamMatch.viewer_side ?? (isSuperAdmin ? 'HOME' : null);

  const nextStep =
    matchOrder < LAST_MATCH_ORDER
      ? {
          path: getPutUpPath(teamMatchId, matchOrder + 1),
          label: t('putUp.nextMatch', { n: matchOrder + 1 }),
        }
      : { path: nightPath, label: t('putUp.backToNight') };

  const handleReset = async () => {
    await navigate(putUpPath);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center">
        <Button asChild variant="ghost" size="sm" className="shrink-0">
          <Link to={putUpPath} aria-label={t('liveScoring.backToPutUp')}>
            <ArrowLeft aria-hidden />
          </Link>
        </Button>
        <PageTitle>{t('putUp.title', { n: matchOrder })}</PageTitle>
      </div>
      <LiveMatchContent
        teamMatch={teamMatch}
        matchOrder={matchOrder}
        viewerSide={viewerSide}
        nextStep={nextStep}
        onReset={handleReset}
      />
    </div>
  );
};

interface LiveMatchContentProps {
  teamMatch: TeamMatch;
  matchOrder: number;
  viewerSide: MatchSide | null;
  nextStep: ScoreNextStep;
  onReset: () => Promise<void>;
}

// What Match `matchOrder` shows, first match wins: the reset notice, a forfeit's result, "not put
// up yet", "not a player", "already submitted", then the scorekeeper itself.
const LiveMatchContent = ({
  teamMatch,
  matchOrder,
  viewerSide,
  nextStep,
  onReset,
}: LiveMatchContentProps) => {
  const { t } = useTranslation();
  const playerMatch = getPlayerMatch(teamMatch, matchOrder);
  const lastReset = teamMatch.last_reset;

  if (!playerMatch && lastReset?.match_order === matchOrder) {
    return <ScoreResetNotice teamMatch={teamMatch} lastReset={lastReset} />;
  }

  if (playerMatch && playerMatch.outcome !== 'PLAYED') {
    return <ForfeitResultCard teamMatch={teamMatch} playerMatch={playerMatch} />;
  }

  const setup = playerMatch ? getMatchSetup(playerMatch) : null;
  if (!playerMatch || !setup) {
    return (
      <StateCard
        icon={Users}
        title={t('liveScoring.notPutUpTitle', { n: matchOrder })}
        body={t('liveScoring.notPutUpBody')}
      />
    );
  }

  if (!viewerSide) {
    return (
      <StateCard
        icon={Users}
        title={t('liveScoring.notPlayerTitle')}
        body={t('liveScoring.notPlayerBody')}
      />
    );
  }

  // Sent with the team's scorecard: the result can no longer change on this phone.
  if (isSubmittedBySide(playerMatch, viewerSide)) {
    return (
      <StateCard
        icon={CloudUpload}
        title={t('liveScoring.submittedTitle', { n: matchOrder })}
        body={t('liveScoring.submittedBody')}
      />
    );
  }

  return (
    <LiveScorekeeper
      teamMatch={teamMatch}
      playerMatch={playerMatch}
      setup={setup}
      viewerSide={viewerSide}
      nextStep={nextStep}
      onReset={onReset}
    />
  );
};
