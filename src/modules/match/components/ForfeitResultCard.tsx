import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { MatchSide, PlayerMatch, TeamMatch } from '../services/match.type';
import { getOtherSide } from '../utils/coin';
import { getForfeitingSide, getNightPoints } from '../utils/forfeit';
import { getPlayerNameBySide, getTeamNameBySide } from '../utils/team-match';

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];

// This phone's team's points from the forfeit, as its sent result holds them; null for a
// viewer on neither roster.
const getViewerPoints = (playerMatch: PlayerMatch, viewerSide: MatchSide | null): number | null => {
  const points = playerMatch.viewer_team_points;

  if (!viewerSide || !points) {
    return null;
  }
  return viewerSide === 'HOME' ? points.home_points : points.away_points;
};

const getChipKey = (viewerSide: MatchSide | null, isLoss: boolean) => {
  if (!viewerSide) {
    return 'putUp.forfeit.chipNeutral' as const;
  }
  return isLoss ? ('putUp.forfeit.chipLoss' as const) : ('putUp.forfeit.chipWin' as const);
};

interface ForfeitResultCardProps {
  teamMatch: TeamMatch;
  playerMatch: PlayerMatch;
}

// A match logged as a forfeit at put-up, from this phone's team: the win or the loss with the
// points league-be gave this team, who is credited with it, and the team match's points so far.
// A viewer on neither roster sees which team forfeited.
export const ForfeitResultCard = ({ teamMatch, playerMatch }: ForfeitResultCardProps) => {
  const { t } = useTranslation();
  const forfeitingSide = getForfeitingSide(playerMatch);

  if (!forfeitingSide) {
    return null;
  }

  const winnerSide = getOtherSide(forfeitingSide);
  const viewerSide = teamMatch.viewer_side;
  const isLoss = viewerSide === forfeitingSide;
  const viewerPoints = getViewerPoints(playerMatch, viewerSide);
  const winnerName = getPlayerNameBySide(playerMatch, winnerSide) ?? '';
  const nightPoints = getNightPoints(teamMatch);

  return (
    <section
      aria-labelledby="forfeit-result-title"
      className={cn(
        'flex flex-col gap-2.5 rounded-sheet border bg-card p-4',
        isLoss ? 'border-destructive-border' : 'border-primary-border',
      )}
    >
      <h2
        id="forfeit-result-title"
        className={cn(
          'self-start rounded-md px-2 py-0.5 text-xs font-semibold',
          isLoss
            ? 'bg-destructive-soft text-destructive-soft-foreground'
            : 'bg-primary-soft text-primary-soft-foreground',
        )}
      >
        {t(getChipKey(viewerSide, isLoss), { n: playerMatch.match_order })}
      </h2>
      {viewerPoints !== null && (
        <p className="text-title">
          {viewerPoints === 0
            ? t('putUp.forfeit.zeroPoints')
            : t('putUp.forfeit.points', { count: viewerPoints })}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        {isLoss
          ? t('putUp.forfeit.lossBody', { name: winnerName })
          : t('putUp.forfeit.winBody', {
              team: getTeamNameBySide(teamMatch, forfeitingSide),
              name: winnerName,
            })}
      </p>
      {nightPoints && (
        <div className="flex flex-col gap-1 border-t border-border pt-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            {t('putUp.forfeit.nightSoFar')}
          </span>
          {MATCH_SIDES.map((side) => (
            <p key={side} className="flex items-center justify-between text-sm">
              <span>{getTeamNameBySide(teamMatch, side)}</span>
              <span className="tabular font-semibold">{nightPoints[side]}</span>
            </p>
          ))}
        </div>
      )}
    </section>
  );
};
