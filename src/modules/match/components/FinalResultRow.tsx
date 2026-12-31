import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { MatchSide } from '../services/match.type';
import type { FinalResultRow as FinalResultRowData, FinalResultSide } from '../utils/final-result';

interface SideTileProps {
  side: MatchSide;
  result: FinalResultSide;
}

const SideTile = ({ side, result }: SideTileProps) => {
  const { t } = useTranslation();
  const isAway = side === 'AWAY';
  const { isWinner } = result;

  return (
    <div
      className={cn(
        'flex min-h-28 min-w-0 flex-col gap-1 rounded-card px-2.5 py-2',
        isWinner ? 'bg-primary text-primary-foreground' : 'bg-border text-foreground',
      )}
    >
      <div className={cn('flex items-start gap-1.5', isAway && 'flex-row-reverse')}>
        <span
          className={cn(
            'flex min-w-0 grow flex-col gap-0.75',
            isAway ? 'items-end text-right' : 'items-start',
          )}
        >
          <span className="text-body-sm font-bold">
            {result.playerName ?? t('match.night.final.forfeit')}
          </span>
          {result.isLagWinner && (
            <span
              className={cn(
                'inline-flex h-4 items-center rounded-sm px-1.25 text-micro font-bold',
                isWinner ? 'bg-primary-foreground/25' : 'bg-card text-muted-foreground',
              )}
            >
              {t('match.night.final.lag')}
            </span>
          )}
        </span>
        {result.skillLevel != null && (
          <span
            title={t('match.night.final.skillLevel')}
            className={cn(
              'flex size-7 shrink-0 flex-col items-center justify-center rounded-full border-[1.5px] leading-none',
              isWinner ? 'border-primary-foreground/80' : 'border-muted-foreground',
            )}
          >
            <span className="text-xs font-bold">{result.skillLevel}</span>
            <span className="text-micro leading-none font-semibold">
              {t('match.night.final.skillLevelShort')}
            </span>
          </span>
        )}
      </div>
      <span className="grow" />
      <span className="self-center text-title-lg tabular-nums">{result.points}</span>
      <span className="self-center text-micro opacity-85">
        {t('match.night.final.pointsEarned')}
      </span>
    </div>
  );
};

const GamesOfRace = ({ result }: { result: FinalResultSide }) => {
  return (
    <span className={result.hasReachedRace ? 'text-primary-text' : 'text-muted-foreground'}>
      {result.games}/{result.race ?? '–'}
    </span>
  );
};

interface FinalResultRowProps {
  row: FinalResultRowData;
}

// One player match of the published night: both players' tiles, the winner's in primary, and
// games won against the race between them.
export const FinalResultRow = ({ row }: FinalResultRowProps) => {
  const { t } = useTranslation();
  const { HOME: home, AWAY: away } = row.sides;
  const forfeitLabel = t('match.night.final.forfeit');

  return (
    <div
      role="group"
      aria-label={t('match.night.final.rowLabel', {
        n: row.order,
        home: home.playerName ?? forfeitLabel,
        homePoints: home.points,
        away: away.playerName ?? forfeitLabel,
        awayPoints: away.points,
      })}
      className="grid grid-cols-[minmax(0,1fr)_4.75rem_minmax(0,1fr)] items-stretch gap-2"
    >
      <SideTile side="HOME" result={home} />
      <div className="flex flex-col items-center justify-center gap-0.5 text-center tabular-nums">
        <span className="text-body-sm font-semibold">
          {t('match.night.matchN', { n: row.order })}
        </span>
        <span className="text-xs font-bold whitespace-nowrap">
          <GamesOfRace result={home} />
          <span className="text-muted-foreground"> – </span>
          <GamesOfRace result={away} />
        </span>
        <abbr
          title={t('match.night.final.gamesFull')}
          className="text-micro text-muted-foreground no-underline"
        >
          {t('match.night.final.gamesShort')}
        </abbr>
      </div>
      <SideTile side="AWAY" result={away} />
    </div>
  );
};
