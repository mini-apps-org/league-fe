import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { MatchSide } from '../services/match.type';
import { getOtherSide } from '../utils/coin';
import type { MatchState, PerSide } from '../utils/compute-match';
import { getOutcomeTag } from '../utils/rack-outcome';

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];

interface ScoreDoneProps {
  state: MatchState;
  names: PerSide<string>;
}

// The match is over: the score, the points each team earns, and the totals sent with the result.
export const ScoreDone = ({ state, names }: ScoreDoneProps) => {
  const { t } = useTranslation();
  const winner = state.winner;
  const points = state.points;

  if (!winner || !points) {
    return null;
  }

  const loser = getOtherSide(winner);
  const loserGames = state.games[loser];

  const accolades = state.racks
    .filter((rack) => rack.outcome === 'BREAK_AND_RUN' || rack.outcome === 'EIGHT_ON_BREAK')
    .map((rack) => `${getOutcomeTag(rack.outcome) ?? ''} ${names[rack.winner]}`);

  return (
    <section
      aria-labelledby="score-done"
      className="flex flex-col gap-3 rounded-sheet border border-border bg-card p-4"
    >
      <span className="inline-flex h-5.5 items-center self-start rounded-md bg-primary-soft px-2 text-xs font-semibold text-primary-soft-foreground">
        {t('liveScoring.done.badge')}
      </span>
      <h2 id="score-done" className="text-title-sm">
        {t('liveScoring.done.title', {
          name: names[winner],
          games: state.games[winner],
          other: loserGames,
        })}
      </h2>
      <div className="grid grid-cols-2 gap-2.5">
        {MATCH_SIDES.map((side) => (
          <div
            key={side}
            className={cn(
              'flex flex-col gap-0.5 rounded-card border p-3',
              side === winner ? 'border-primary bg-primary-soft' : 'border-border bg-muted',
            )}
          >
            <span
              className={cn(
                'text-body-sm',
                side === winner ? 'text-primary-soft-foreground' : 'text-muted-foreground',
              )}
            >
              {names[side]}
            </span>
            <span className="tabular text-title">
              {t('liveScoring.done.points', { count: points[side] })}
            </span>
          </div>
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3">
        <div className="flex flex-col">
          <dt className="text-xs text-muted-foreground">{t('liveScoring.done.innings')}</dt>
          <dd className="tabular text-heading">{state.matchInnings}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-xs text-muted-foreground">{t('liveScoring.done.defShots')}</dt>
          <dd className="tabular text-heading">
            {state.defensiveShots.HOME}–{state.defensiveShots.AWAY}
          </dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-xs text-muted-foreground">{t('liveScoring.done.accolades')}</dt>
          <dd className="text-heading">
            {accolades.length > 0 ? accolades.join(', ') : t('liveScoring.done.noAccolades')}
          </dd>
        </div>
      </dl>
    </section>
  );
};
