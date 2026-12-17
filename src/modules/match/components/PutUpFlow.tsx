import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { SkillLevelSquare } from '@/shared/components/SkillLevelSquare';
import { invalidateKeys } from '@/shared/configs/query-client';
import { isConflictError, messageFor } from '@/shared/utils/errors';

import {
  MATCH_KEYS,
  matchQueries,
  usePutUpPlayerMatch,
  useReleasePutUpLock,
} from '../services/match.hook';
import type { MatchSide, PutUpCandidate, TeamMatch } from '../services/match.type';
import { getOtherSide } from '../utils/coin';
import { getLivePath } from '../utils/match-paths';
import { raceFor } from '../utils/rules';
import { getTeamIdBySide, getTeamNameBySide } from '../utils/team-match';
import { PutUpPlayerList } from './PutUpPlayerList';

type PutUpStep = 'FIRST' | 'SECOND';

interface PutUpFlowProps {
  teamMatch: TeamMatch;
  matchOrder: number;
  firstSide: MatchSide;
}

// The phone holding the put-up lock picks the first side's player, then the other side's,
// and confirms once: league-be creates the player match with both and releases the lock, and
// this phone goes on to score it.
export const PutUpFlow = ({ teamMatch, matchOrder, firstSide }: PutUpFlowProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const putUpPlayerMatch = usePutUpPlayerMatch();
  const releasePutUpLock = useReleasePutUpLock();
  const [step, setStep] = useState<PutUpStep>('FIRST');
  const [firstPick, setFirstPick] = useState<PutUpCandidate | null>(null);
  const [secondPick, setSecondPick] = useState<PutUpCandidate | null>(null);

  const secondSide = getOtherSide(firstSide);
  const pickingSide = step === 'FIRST' ? firstSide : secondSide;
  const pick = step === 'FIRST' ? firstPick : secondPick;
  const homePick = firstSide === 'HOME' ? firstPick : secondPick;
  const awayPick = firstSide === 'HOME' ? secondPick : firstPick;
  const race =
    homePick === null || awayPick === null
      ? null
      : raceFor(homePick.skill_level, awayPick.skill_level);

  const handleSelect = (candidate: PutUpCandidate) => {
    if (step === 'FIRST') {
      setFirstPick(candidate);
    } else {
      setSecondPick(candidate);
    }
  };

  const handleConfirm = async () => {
    if (homePick === null || awayPick === null) {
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
      toast.error(messageFor(err));

      // The lock ran out, the match was put up elsewhere, or a list changed: reload them.
      if (isConflictError(err)) {
        await invalidateKeys(queryClient, [
          matchQueries.teamMatch(teamMatch.id).queryKey,
          MATCH_KEYS.PUT_UP_CANDIDATES,
        ]);
      }
    }
  };

  const handleCancel = async () => {
    try {
      await releasePutUpLock.mutateAsync(teamMatch.id);
    } catch (err) {
      toast.error(messageFor(err));
    }
  };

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
      </div>

      {step === 'SECOND' && firstPick !== null && (
        <div className="flex items-center gap-3 rounded-card border border-line bg-card px-3.5 py-2.5">
          <SkillLevelSquare skillLevel={firstPick.skill_level} />
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="text-xs text-muted-foreground">
              {t('putUp.teamPutUp', { team: getTeamNameBySide(teamMatch, firstSide) })}
            </span>
            <span className="truncate font-medium">{firstPick.full_name}</span>
          </span>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setStep('FIRST');
            }}
          >
            {t('putUp.changePick')}
          </Button>
        </div>
      )}

      <PutUpPlayerList
        key={pickingSide}
        teamMatchId={teamMatch.id}
        teamId={getTeamIdBySide(teamMatch, pickingSide)}
        selectedPlayerId={pick?.player_id ?? null}
        onSelect={handleSelect}
      />

      {step === 'SECOND' && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {race === null
            ? t('putUp.raceUnknown')
            : t('putUp.race', { home: race.home, away: race.away })}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {step === 'FIRST' ? (
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={firstPick === null}
            onClick={() => {
              setStep('SECOND');
            }}
          >
            {t('putUp.next', { team: getTeamNameBySide(teamMatch, secondSide) })}
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={secondPick === null || putUpPlayerMatch.isPending}
            onClick={handleConfirm}
          >
            {putUpPlayerMatch.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('putUp.confirm')}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          disabled={releasePutUpLock.isPending || putUpPlayerMatch.isPending}
          onClick={handleCancel}
        >
          {t('putUp.cancel')}
        </Button>
      </div>
    </div>
  );
};
