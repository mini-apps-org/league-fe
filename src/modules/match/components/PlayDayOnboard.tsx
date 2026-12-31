import { useTranslation } from 'react-i18next';

import type { MatchSide, TeamMatch } from '../services/match.type';
import { CoinFlip } from './CoinFlip';

interface PlayDayOnboardProps {
  teamMatch: TeamMatch;
  isPending: boolean;
  onContinue: (side: MatchSide) => Promise<void>;
}

// The night before the coin flip is saved: who plays whom, then the flip for who puts up first.
export const PlayDayOnboard = ({ teamMatch, isPending, onContinue }: PlayDayOnboardProps) => {
  const { t } = useTranslation();
  return (
    <>
      <div className="flex flex-col gap-2 rounded-sheet border border-border bg-card p-3.5">
        <p className="flex items-center gap-2.5">
          <span className="w-12 text-xs text-muted-foreground">{t('match.night.home')}</span>
          <span className="font-semibold">{teamMatch.home_team_name}</span>
        </p>
        <p className="flex items-center gap-2.5">
          <span className="w-12 text-xs text-muted-foreground">{t('match.night.away')}</span>
          <span className="font-semibold">{teamMatch.away_team_name}</span>
        </p>
      </div>
      <CoinFlip
        homeName={teamMatch.home_team_name}
        awayName={teamMatch.away_team_name}
        isSaving={isPending}
        onContinue={onContinue}
      />
    </>
  );
};
