import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { invalidateKeys } from '@/shared/configs/query-client';
import { isAnyConflictError, messageFor } from '@/shared/utils/errors';

import type { PutUpStep } from '../hooks/usePutUpPicks';
import { usePutUpPicks } from '../hooks/usePutUpPicks';
import {
  MATCH_KEYS,
  matchQueries,
  usePutUpCandidates,
  usePutUpPlayerMatch,
  useReleasePutUpLock,
} from '../services/match.hook';
import type { MatchSide, PutUpCandidate, TeamMatch } from '../services/match.type';
import { useForfeitPlayerMatch, useUpsertReplayRequest } from '../services/play-day.hook';
import { getOtherSide } from '../utils/coin';
import { getLivePath } from '../utils/match-paths';
import {
  canRecordForfeit,
  getDeclinedPlayerIds,
  getReplayRequestsFor,
  hasPlayedTonight,
  isPickReady,
  isReadyPick,
} from '../utils/put-up';
import { raceFor } from '../utils/rules';
import { getTeamIdBySide, getTeamNameBySide } from '../utils/team-match';
import { PutUpPickedCard } from './PutUpPickedCard';
import { PutUpPlayerList } from './PutUpPlayerList';
import { ReplayPickStatus } from './ReplayPickStatus';
import { ReplayPlayerDrawer } from './ReplayPlayerDrawer';

interface PutUpFlowProps {
  teamMatch: TeamMatch;
  matchOrder: number;
  firstSide: MatchSide;
}

// The phone holding the put-up lock picks the first side's player, then the other side's,
// and confirms once: league-be creates the player match with both and releases the lock, and
// this phone goes on to score it. A player who already played is asked first and must agree;
// a side that cannot field anyone records a forfeit, credited to the other side's pick.
export const PutUpFlow = ({ teamMatch, matchOrder, firstSide }: PutUpFlowProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const putUpPlayerMatch = usePutUpPlayerMatch();
  const releasePutUpLock = useReleasePutUpLock();
  const upsertReplayRequest = useUpsertReplayRequest();
  const forfeitPlayerMatch = useForfeitPlayerMatch();
  const [step, setStep] = useState<PutUpStep>('FIRST');
  const replayRequests = teamMatch.replay_requests;
  const declinedIds = getDeclinedPlayerIds(replayRequests, matchOrder);
  const { firstPick, secondPick, setPick } = usePutUpPicks(step, declinedIds);
  const [replayCandidate, setReplayCandidate] = useState<PutUpCandidate | null>(null);
  const [forfeitingSide, setForfeitingSide] = useState<MatchSide | null>(null);

  const secondSide = getOtherSide(firstSide);
  const pickingSide = step === 'FIRST' ? firstSide : secondSide;
  const pick = step === 'FIRST' ? firstPick : secondPick;
  const candidatesQuery = usePutUpCandidates(teamMatch.id, getTeamIdBySide(teamMatch, pickingSide));
  const isReady = (candidate: PutUpCandidate | null) => {
    return isReadyPick(candidate, replayRequests, matchOrder);
  };
  const homePick = firstSide === 'HOME' ? firstPick : secondPick;
  const awayPick = firstSide === 'HOME' ? secondPick : firstPick;
  const race = !homePick || !awayPick ? null : raceFor(homePick.skill_level, awayPick.skill_level);
  const isForfeitOpen =
    !forfeitingSide &&
    !!candidatesQuery.data &&
    canRecordForfeit(candidatesQuery.data, declinedIds);
  const isBusy =
    putUpPlayerMatch.isPending || forfeitPlayerMatch.isPending || releasePutUpLock.isPending;

  const handleSelect = (candidate: PutUpCandidate) => {
    if (hasPlayedTonight(candidate) && !isPickReady(candidate, replayRequests, matchOrder)) {
      setReplayCandidate(candidate);
      return;
    }
    setPick(candidate);
  };

  const refreshAfterConflict = async (err: unknown) => {
    toast.error(messageFor(err));

    // The lock ran out, the match was put up elsewhere, or a list changed: reload them.
    if (isAnyConflictError(err)) {
      await invalidateKeys(queryClient, [
        matchQueries.teamMatch(teamMatch.id).queryKey,
        MATCH_KEYS.PUT_UP_CANDIDATES,
      ]);
    }
  };

  // The answer goes in at once: agreed keeps the pick, declined leaves the step without one.
  const handleReplayAnswer = async (isAgreed: boolean) => {
    if (!replayCandidate) {
      return;
    }
    try {
      await upsertReplayRequest.mutateAsync({
        teamMatchId: teamMatch.id,
        matchOrder,
        input: { player_id: replayCandidate.player_id, is_agreed: isAgreed },
      });
      if (isAgreed) {
        setPick(replayCandidate);
      }
      setReplayCandidate(null);
    } catch (err) {
      await refreshAfterConflict(err);
    }
  };

  const handleConfirm = async () => {
    if (
      !isReadyPick(homePick, replayRequests, matchOrder) ||
      !isReadyPick(awayPick, replayRequests, matchOrder)
    ) {
      return;
    }
    try {
      await putUpPlayerMatch.mutateAsync({
        teamMatchId: teamMatch.id,
        matchOrder,
        input: { home_player_id: homePick.player_id, away_player_id: awayPick.player_id },
      });
      await navigate(getLivePath(teamMatch.id, matchOrder));
    } catch (err) {
      await refreshAfterConflict(err);
    }
  };

  // The side picking now can't field anyone: the first side hands over to the other side's
  // pick, which wins; the second side forfeits to the first side's pick at once.
  const handleRecordForfeit = async (side: MatchSide, winner: PutUpCandidate | null) => {
    if (!winner) {
      setForfeitingSide(side);
      setStep('SECOND');
      return;
    }
    try {
      await forfeitPlayerMatch.mutateAsync({
        teamMatchId: teamMatch.id,
        matchOrder,
        input: { forfeiting_side: side, winner_player_id: winner.player_id },
      });
      toast.success(t('putUp.forfeit.recorded', { n: matchOrder }));
    } catch (err) {
      await refreshAfterConflict(err);
    }
  };

  const handleCancel = async () => {
    try {
      await releasePutUpLock.mutateAsync(teamMatch.id);
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

  // Next in step 1, Confirm in step 2, or Record forfeit once a side forfeits.
  const getPrimaryAction = () => {
    if (forfeitingSide) {
      return {
        label: t('putUp.forfeit.record'),
        isDisabled: !isReady(secondPick) || isBusy,
        isPending: forfeitPlayerMatch.isPending,
        onClick: async () => {
          await handleRecordForfeit(forfeitingSide, secondPick);
        },
      };
    }
    if (step === 'FIRST') {
      return {
        label: t('putUp.next', { team: getTeamNameBySide(teamMatch, secondSide) }),
        isDisabled: !isReady(firstPick),
        isPending: false,
        onClick: () => {
          setStep('SECOND');
        },
      };
    }
    return {
      label: t('putUp.confirm'),
      isDisabled: !isReady(secondPick) || isBusy,
      isPending: putUpPlayerMatch.isPending,
      onClick: handleConfirm,
    };
  };
  const primaryAction = getPrimaryAction();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <p className="text-xs font-medium text-muted-foreground">
          {t('putUp.step', { n: step === 'FIRST' ? 1 : 2 })}
        </p>
        <h2 className="text-[17px] font-semibold">
          {step === 'FIRST'
            ? t('putUp.firstPicks', { team: getTeamNameBySide(teamMatch, firstSide) })
            : t('putUp.secondPicks', { team: getTeamNameBySide(teamMatch, secondSide) })}
        </h2>
        {forfeitingSide && (
          <p className="text-sm text-destructive">
            {t('putUp.forfeit.pickWinner', {
              team: getTeamNameBySide(teamMatch, forfeitingSide),
              n: matchOrder,
            })}
          </p>
        )}
      </div>

      {step === 'SECOND' && firstPick && !forfeitingSide && (
        <PutUpPickedCard
          teamName={getTeamNameBySide(teamMatch, firstSide)}
          candidate={firstPick}
          onChange={() => {
            setStep('FIRST');
          }}
        />
      )}

      <PutUpPlayerList
        key={pickingSide}
        teamMatchId={teamMatch.id}
        teamId={getTeamIdBySide(teamMatch, pickingSide)}
        selectedPlayerId={pick?.player_id ?? null}
        onSelect={handleSelect}
      />

      <ReplayPickStatus replayRequests={getReplayRequestsFor(replayRequests, matchOrder)} />

      {step === 'SECOND' && !forfeitingSide && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {!race ? t('putUp.raceUnknown') : t('putUp.race', { home: race.home, away: race.away })}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button
          type="button"
          size="lg"
          variant={forfeitingSide ? 'destructive' : 'default'}
          className="w-full"
          disabled={primaryAction.isDisabled}
          onClick={primaryAction.onClick}
        >
          {primaryAction.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {primaryAction.label}
        </Button>
        {isForfeitOpen && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isBusy}
            onClick={async () => {
              await handleRecordForfeit(pickingSide, step === 'SECOND' ? firstPick : null);
            }}
          >
            {t('putUp.forfeit.offer', { team: getTeamNameBySide(teamMatch, pickingSide) })}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          disabled={isBusy}
          onClick={handleCancel}
        >
          {t('putUp.cancel')}
        </Button>
      </div>

      {replayCandidate && candidatesQuery.data && (
        <ReplayPlayerDrawer
          candidate={replayCandidate}
          candidates={candidatesQuery.data}
          isPending={upsertReplayRequest.isPending}
          onAnswer={handleReplayAnswer}
          onClose={() => {
            setReplayCandidate(null);
          }}
        />
      )}
    </div>
  );
};
