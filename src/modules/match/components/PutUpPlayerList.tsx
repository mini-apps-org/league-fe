import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { Check, Info } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorBanner } from '@/shared/components/ErrorBanner';
import { SkillLevelSquare } from '@/shared/components/SkillLevelSquare';
import { STATUS_TONE_STYLE } from '@/shared/utils/status-colors';

import { usePutUpCandidates } from '../services/match.hook';
import type { PutUpCandidate } from '../services/match.type';
import { isOverSkillLevelCap } from '../utils/put-up';
import { isPutUpPlayable } from '../utils/team-match';

interface PutUpPlayerListProps {
  teamMatchId: string;
  teamId: string;
  selectedPlayerId: string | null;
  onSelect: (candidate: PutUpCandidate) => void;
}

// One team's roster for its next put-up, with the skill levels used tonight against the cap.
// A player who would take the team past the cap is disabled, as is one who already played
// while the team has a fresh player; league-be checks both again on Confirm.
export const PutUpPlayerList = ({
  teamMatchId,
  teamId,
  selectedPlayerId,
  onSelect,
}: PutUpPlayerListProps) => {
  const { t } = useTranslation();
  const candidatesQuery = usePutUpCandidates(teamMatchId, teamId);

  if (candidatesQuery.isPending) {
    return (
      <div className="flex flex-col gap-2" aria-busy>
        <Skeleton className="h-15 w-full" />
        <Skeleton className="h-15 w-full" />
        <Skeleton className="h-15 w-full" />
      </div>
    );
  }

  if (candidatesQuery.isError) {
    return (
      <ErrorBanner
        error={candidatesQuery.error}
        onRetry={async () => {
          await candidatesQuery.refetch();
        }}
      />
    );
  }

  const candidatesData = candidatesQuery.data;
  const { candidates, is_short_of_players: isShortOfPlayers } = candidatesData;

  if (candidates.length === 0) {
    return (
      <div className="flex flex-col gap-1 rounded-card border border-border p-4">
        <p className="font-medium">{t('roster.emptyTitle')}</p>
        <p className="text-sm text-muted-foreground">{t('roster.emptyBody')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {isShortOfPlayers && (
        <Alert>
          <Info aria-hidden />
          <AlertTitle>{t('putUp.shortTitle')}</AlertTitle>
          <AlertDescription>{t('putUp.shortBody')}</AlertDescription>
        </Alert>
      )}
      <p className="tabular self-end text-body-sm text-muted-foreground">
        {t('putUp.slUsed', {
          used: candidatesData.skill_level_used,
          cap: candidatesData.skill_level_cap,
        })}
      </p>
      <ul className="overflow-hidden rounded-card border border-border">
        {candidates.map((candidate) => {
          const isSelected = candidate.player_id === selectedPlayerId;
          const isOverCap = isOverSkillLevelCap(candidate, candidatesData);

          return (
            <li key={candidate.player_id} className="border-b border-border last:border-b-0">
              <button
                type="button"
                aria-pressed={isSelected}
                disabled={isOverCap || !isPutUpPlayable(candidate, isShortOfPlayers)}
                className={cn(
                  'flex min-h-15 w-full items-center gap-3 py-2 pr-4 pl-3 text-left disabled:cursor-not-allowed disabled:text-muted-foreground',
                  isSelected && 'bg-primary-soft',
                )}
                onClick={() => {
                  onSelect(candidate);
                }}
              >
                <SkillLevelSquare skillLevel={candidate.skill_level} />
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate font-medium">{candidate.full_name}</span>
                  <span className="tabular text-body-sm text-muted-foreground">
                    {candidate.member_id}
                  </span>
                </span>
                {isOverCap && (
                  <Badge variant="secondary" className={STATUS_TONE_STYLE.danger.className}>
                    {t('putUp.overCap')}
                  </Badge>
                )}
                {!isOverCap && candidate.played_match_orders.length > 0 && (
                  <Badge variant="secondary" className={STATUS_TONE_STYLE.progress.className}>
                    {t('putUp.playedMatch', {
                      orders: candidate.played_match_orders.join(', '),
                    })}
                  </Badge>
                )}
                {isSelected && (
                  <Check className="size-5 shrink-0 text-primary-soft-foreground" aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
