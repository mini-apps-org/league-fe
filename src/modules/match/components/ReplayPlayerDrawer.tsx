import { useTranslation } from 'react-i18next';

import { LoaderCircle } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { StatusDotBadge } from '@/shared/components/StatusDotBadge';

import type { PutUpCandidate, PutUpCandidates } from '../services/match.type';

interface ReplayPlayerDrawerProps {
  candidate: PutUpCandidate;
  candidates: PutUpCandidates;
  isPending: boolean;
  onAnswer: (isAgreed: boolean) => Promise<void>;
  onClose: () => void;
}

// Picking a player who already played, while the team is short of players: they may play
// twice only if they agree, and the skill level cap still counts them. The put-up phone asks
// them in person and records the answer here; nobody can be made to play twice.
export const ReplayPlayerDrawer = ({
  candidate,
  candidates,
  isPending,
  onAnswer,
  onClose,
}: ReplayPlayerDrawerProps) => {
  const { t } = useTranslation();
  const firstName = candidate.full_name.split(' ').at(-1) ?? candidate.full_name;

  return (
    <ResponsiveDrawer
      title={t('putUp.replay.title')}
      isBusy={isPending}
      footer={
        <>
          <Button
            type="button"
            size="lg"
            disabled={isPending}
            onClick={async () => {
              await onAnswer(true);
            }}
          >
            {isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            {t('putUp.replay.agrees', { name: firstName })}
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            disabled={isPending}
            onClick={async () => {
              await onAnswer(false);
            }}
          >
            {t('putUp.replay.declines', { name: firstName })}
          </Button>
          <Button type="button" variant="ghost" disabled={isPending} onClick={onClose}>
            {t('putUp.replay.pickOther')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-3">
        <span className="self-start">
          <StatusDotBadge tone="progress">{t('putUp.replay.chip')}</StatusDotBadge>
        </span>
        <p className="text-sm">
          {t('putUp.replay.body', {
            name: candidate.full_name,
            orders: candidate.played_match_orders.join(', '),
            used: candidates.skill_level_used,
            sl: candidate.skill_level,
            total: candidates.skill_level_used + candidate.skill_level,
            cap: candidates.skill_level_cap,
          })}
        </p>
      </div>
    </ResponsiveDrawer>
  );
};
