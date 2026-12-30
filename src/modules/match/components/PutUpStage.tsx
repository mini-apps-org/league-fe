import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { LoaderCircle, Lock, Users } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useMe } from '@/modules/auth';
import { StateCard } from '@/shared/components/StateCard';
import { isAnyConflictError, messageFor } from '@/shared/utils/errors';

import { usePutUpLockRenewal } from '../hooks/usePutUpLockRenewal';
import { matchQueries, useClaimPutUpLock } from '../services/match.hook';
import type { MatchSide, TeamMatch } from '../services/match.type';
import { getLivePath, getPutUpPath } from '../utils/match-paths';
import {
  getNextPutUpOrder,
  getPlayerMatch,
  getPutUpWait,
  isSubmittedBySide,
} from '../utils/team-match';
import { PutUpFlow } from './PutUpFlow';
import { PutUpResult } from './PutUpResult';

interface PutUpStageProps {
  teamMatch: TeamMatch;
  matchOrder: number;
  firstSide: MatchSide;
}

// What Match `matchOrder`'s put-up shows on this phone. A night is put up in order, and each
// team scores and sends its matches on its own phone without waiting for the other team. So:
// the saved pairing with Score and Next once it is put up, a wait while an earlier match is not
// put up, the two-step pick while this phone holds the put-up lock, a locked notice while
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
  const putUpWait = getPutUpWait(teamMatch, matchOrder);

  const handleStart = async () => {
    try {
      await claimPutUpLock.mutateAsync(teamMatch.id);
    } catch (err) {
      toast.error(messageFor(err));

      // Another phone claimed it first: show who holds it.
      if (isAnyConflictError(err)) {
        await queryClient.invalidateQueries({
          queryKey: matchQueries.teamMatch(teamMatch.id).queryKey,
        });
      }
    }
  };

  if (playerMatch) {
    const canScore = !!viewerSide && !isSubmittedBySide(playerMatch, viewerSide);

    return (
      <div className="flex flex-col gap-3">
        <PutUpResult teamMatch={teamMatch} playerMatch={playerMatch} />
        {canScore && (
          <Button asChild size="lg" className="w-full">
            <Link to={getLivePath(teamMatch.id, matchOrder)}>
              {t('putUp.scoreMatch', { n: matchOrder })}
            </Link>
          </Button>
        )}
        {nextOrder !== null && (
          <Button asChild size="lg" variant={canScore ? 'outline' : 'default'} className="w-full">
            <Link to={getPutUpPath(teamMatch.id, nextOrder)}>
              {t('putUp.nextMatch', { n: nextOrder })}
            </Link>
          </Button>
        )}
      </div>
    );
  }

  if (putUpWait?.reason === 'EARLIER_NOT_PUT_UP') {
    return (
      <StateCard
        icon={Users}
        title={t('putUp.earlierFirstTitle', { n: putUpWait.order })}
        body={t('putUp.earlierFirstBody')}
        action={
          <Button asChild>
            <Link to={getPutUpPath(teamMatch.id, putUpWait.order)}>
              {t('putUp.nextMatch', { n: putUpWait.order })}
            </Link>
          </Button>
        }
      />
    );
  }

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
