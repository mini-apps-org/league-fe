import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { Crown, Lock } from '@/components/icons';
import { formatDate } from '@/shared/utils/format';

import type { MatchSide, TeamMatch } from '../services/match.type';
import type { FinalResult } from '../utils/final-result';
import { getTeamNameBySide } from '../utils/team-match';
import { FinalResultRow } from './FinalResultRow';

const TOTAL_ROWS = ['subtotal', 'bonus', 'total'] as const;

const TOTAL_ROW_STYLE: Record<(typeof TOTAL_ROWS)[number], { value: string; label: string }> = {
  subtotal: { value: 'text-title text-muted-foreground', label: 'text-muted-foreground' },
  bonus: { value: 'text-title-sm text-primary-text', label: 'text-primary-text' },
  total: { value: 'text-title-lg text-foreground', label: 'text-foreground' },
};

interface TeamTileProps {
  name: string;
  total: number;
  isWinner: boolean;
}

const TeamTile = ({ name, total, isWinner }: TeamTileProps) => {
  const { t } = useTranslation();
  const labelKey = isWinner ? 'match.night.final.teamTileWinner' : 'match.night.final.teamTile';

  return (
    <div className="flex min-w-0 flex-col gap-1.5 text-center">
      <span className="truncate text-body-sm font-semibold">{name}</span>
      <div
        role="img"
        aria-label={t(labelKey, { team: name, count: total })}
        className={cn(
          'relative flex h-26 items-center justify-center rounded-card',
          isWinner ? 'bg-primary text-primary-foreground' : 'bg-border text-foreground',
        )}
      >
        {isWinner && <Crown aria-hidden className="absolute size-20 fill-current opacity-20" />}
        <span className="relative text-display tabular-nums">{total}</span>
      </div>
    </div>
  );
};

interface PlayDayFinalResultProps {
  teamMatch: TeamMatch;
  finalResult: FinalResult;
}

// The published night, view only: both teams' totals, each match's points and the
// subtotal, bonus and total. A tie crowns nobody.
export const PlayDayFinalResult = ({ teamMatch, finalResult }: PlayDayFinalResultProps) => {
  const { t } = useTranslation();
  const getTotalValue = (row: (typeof TOTAL_ROWS)[number], side: MatchSide) => {
    const value = finalResult[row][side];

    return row === 'bonus' ? t('match.night.final.bonusValue', { n: value }) : value;
  };

  return (
    <div className="flex flex-col gap-3">
      {finalResult.publishedAt && (
        <p className="inline-flex h-6.5 items-center gap-1.5 self-center rounded-chip bg-primary-soft px-2.5 text-xs font-semibold text-primary-soft-foreground">
          <Lock aria-hidden className="size-3.25" />
          {t('match.night.final.published', { date: formatDate(finalResult.publishedAt) })}
        </p>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] items-end gap-2">
        <TeamTile
          name={getTeamNameBySide(teamMatch, 'HOME')}
          total={finalResult.total.HOME}
          isWinner={finalResult.winnerSide === 'HOME'}
        />
        <span className="flex h-26 items-center justify-center text-sm font-semibold text-muted-foreground">
          {t('match.night.final.vs')}
        </span>
        <TeamTile
          name={getTeamNameBySide(teamMatch, 'AWAY')}
          total={finalResult.total.AWAY}
          isWinner={finalResult.winnerSide === 'AWAY'}
        />
      </div>

      <section aria-labelledby="final-breakdown-title" className="flex flex-col gap-3">
        <h2
          id="final-breakdown-title"
          className="mt-1.5 text-micro font-bold text-muted-foreground uppercase"
        >
          {t('match.night.final.breakdownTitle')}
        </h2>
        {finalResult.rows.map((row) => (
          <FinalResultRow key={row.order} row={row} />
        ))}
      </section>

      <dl className="mt-1 flex flex-col gap-1 text-center tabular-nums">
        {TOTAL_ROWS.map((row) => (
          <div
            key={row}
            className="grid grid-cols-[minmax(0,1fr)_4.75rem_minmax(0,1fr)] items-center gap-x-2"
          >
            <dt
              className={cn(
                'col-start-2 row-start-1 text-body-sm font-semibold',
                TOTAL_ROW_STYLE[row].label,
              )}
            >
              {t(`match.night.final.${row}`)}
            </dt>
            <dd className={cn('col-start-1 row-start-1 m-0', TOTAL_ROW_STYLE[row].value)}>
              {getTotalValue(row, 'HOME')}
            </dd>
            <dd className={cn('col-start-3 row-start-1 m-0', TOTAL_ROW_STYLE[row].value)}>
              {getTotalValue(row, 'AWAY')}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
