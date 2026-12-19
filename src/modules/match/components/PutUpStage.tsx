import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { LoaderCircle, Lock, Users } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useMe } from '@/modules/auth';
import { StateCard } from '@/shared/components/StateCard';
import { isConflictError, messageFor } from '@/shared/utils/errors';

import { usePutUpLockRenewal } from '../hooks/usePutUpLockRenewal';
import { matchQueries, useClaimPutUpLock } from '../services/match.hook';
import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import { getLivePath, getPutUpPath } from '../utils/match-paths';
import {
  getNextPutUpOrder,
  getPlayerMatch,
  getPutUpWait,
  getTeamNameBySide,
  isSubmittedBySide,
} from '../utils/team-match';
import { PutUpFlow } from './PutUpFlow';
import { PutUpResult } from './PutUpResult';

interface PutUpStageProps {
  teamMatch: TeamMatch;
  matchOrder: number;
  firstSide: MatchSide;
}

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];

// What Match `matchOrder`'s put-up shows on this phone. A night is put up one match at a
// time: put up, both teams score and send their results, then the next match. So: the saved
// pairing with Score / waiting / next once it is put up, a wait while an earlier match lacks a
// result, the two-step pick while this phone holds the put-up lock, a locked notice while
// another phone holds it, and Start otherwise. The caller polls the team match, so each phone
// moves on by itself.
export const PutUpStage = ({ teamMatch, matchOrder, firstSide }: PutUpStageProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const claimPutUpLock = useClaimPutUpLock();

  const lockedBy = teamMatch.put_up_locked_by;
  const isHolder = lockedBy !== null && lockedBy === me?.user.id;

  usePutUpLockRenewal(teamMatch.id, isHolder);

  const playerMatch = getPlayerMatch(teamMatch, matchOrder);
  const nextOrder = getNextPutUpOrder(teamMatch);
  const viewerSide = teamMatch.viewer_side;

  const getPendingTeams = (pendingMatch: PlayerMatch): string => {
    return MATCH_SIDES.filter((side) => !isSubmittedBySide(pendingMatch, side))
      .map((side) => getTeamNameBySide(teamMatch, side))
      .join(', ');
  };

  // Score while the viewer's team has not sent this match's result; otherwise wait for the
  // other team.
  const renderResultsAction = (pendingMatch: PlayerMatch) => {
    if (viewerSide !== null && !isSubmittedBySide(pendingMatch, viewerSide)) {
      return (
        <Button asChild size="lg" className="w-full">
          <Link to={getLivePath(teamMatch.id, pendingMatch.match_order)}>
            {t('putUp.scoreMatch', { n: pendingMatch.match_order })}
          </Link>
        </Button>
      );
    }

    return (
      <p className="text-sm text-muted-foreground">
        {t('putUp.waitingResults', {
          teams: getPendingTeams(pendingMatch),
          n: pendingMatch.match_order,
        })}
      </p>
    );
  };

  const handleStart = async () => {
    try {
      await claimPutUpLock.mutateAsync(teamMatch.id);
    } catch (err) {
      toast.error(messageFor(err));

      // Another phone claimed it first: show who holds it.
      if (isConflictError(err)) {
        await queryClient.invalidateQueries({
          queryKey: matchQueries.teamMatch(teamMatch.id).queryKey,
        });
      }
    }
  };

  if (playerMatch !== null) {
    const isNightReady = getPutUpWait(teamMatch, matchOrder + 1) === null;

    return (
      <div className="flex flex-col gap-3">
        <PutUpResult teamMatch={teamMatch} playerMatch={playerMatch} />
        {isNightReady && nextOrder !== null ? (
          <Button asChild size="lg" className="w-full">
            <Link to={getPutUpPath(teamMatch.id, nextOrder)}>
              {t('putUp.nextMatch', { n: nextOrder })}
            </Link>
          </Button>
        ) : (
          !isNightReady && renderResultsAction(playerMatch)
        )}
      </div>
    );
  }

  // if (putUpWait?.reason === 'EARLIER_NOT_PUT_UP') {
  //   return (
  //     <StateCard
  //       icon={Users}
  //       title={t('putUp.earlierFirstTitle', { n: putUpWait.order })}
  //       body={t('putUp.earlierFirstBody')}
  //       action={
  //         <Button asChild>
  //           <Link to={getPutUpPath(teamMatch.id, putUpWait.order)}>
  //             {t('putUp.nextMatch', { n: putUpWait.order })}
  //           </Link>
  //         </Button>
  //       }
  //     />
  //   );
  // }

  // if (putUpWait?.reason === 'RESULTS_MISSING') {
  //   return (
  //     <StateCard
  //       icon={Clock}
  //       title={t('putUp.waitingResultsTitle', { n: putUpWait.playerMatch.match_order })}
  //       body={t('putUp.waitingResultsBody', { n: matchOrder })}
  //       action={renderResultsAction(putUpWait.playerMatch)}
  //     />
  //   );
  // }

  if (isHolder) {
    return (
      <PutUpFlow
        key={matchOrder}
        teamMatch={teamMatch}
        matchOrder={matchOrder}
        firstSide={firstSide}
      />
    );
  }

  if (lockedBy !== null) {
    return (
      <StateCard
        icon={Lock}
        title={t('putUp.lockedTitle', { name: teamMatch.put_up_locked_by_name ?? '' })}
        body={t('putUp.lockedBody', { n: matchOrder })}
      />
    );
  }

  return (
    <StateCard
      icon={Users}
      title={t('putUp.startTitle', { n: matchOrder })}
      body={t('putUp.startBody')}
      action={
        <Button disabled={claimPutUpLock.isPending} onClick={handleStart}>
          {claimPutUpLock.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {t('putUp.start')}
        </Button>
      }
    />
  );
};
