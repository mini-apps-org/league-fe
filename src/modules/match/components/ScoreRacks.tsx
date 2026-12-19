import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { getOtherSide } from '../utils/coin';
import type { MatchSetup, MatchState, PerSide, Rack } from '../utils/compute-match';
import { isOnHill } from '../utils/compute-match';
import { getOutcomeTag, isShooterWinOutcome } from '../utils/rack-outcome';

const HillHillChip = () => {
  const { t } = useTranslation();

  return (
    <span className="inline-flex h-5.5 items-center gap-1.5 rounded-md bg-highlight-soft px-2 text-xs font-semibold text-highlight-foreground">
      <span aria-hidden className="size-1.5 rounded-full bg-highlight" />
      {t('liveScoring.racks.hillHill')}
    </span>
  );
};

interface RackNumberProps {
  no: number;
}

const RackNumber = ({ no }: RackNumberProps) => {
  const { t } = useTranslation();

  return (
    <span className="tabular flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-[13px] font-semibold text-muted-foreground">
      <span className="sr-only">{t('liveScoring.racks.rack')} </span>
      {no}
    </span>
  );
};

interface RackSummaryProps {
  rack: Rack;
  names: PerSide<string>;
}

// Who won the rack, with a dot in their side's colour, and how it ended. A foul on the 8 is
// named for the player who made it, who is not the winner.
const RackSummary = ({ rack, names }: RackSummaryProps) => {
  const { t } = useTranslation();
  const outcomeLabel = t(`liveScoring.outcome.${rack.outcome}`);

  return (
    <span className="flex min-w-0 flex-1 flex-col leading-tight">
      <span className="font-semibold">
        <span
          aria-hidden
          className={cn(
            'mr-1.5 inline-block size-2 rounded-full',
            rack.winner === 'HOME' ? 'bg-primary' : 'bg-highlight',
          )}
        />
        {t('liveScoring.racks.won', { name: names[rack.winner] })}
      </span>
      <span className="text-xs text-muted-foreground">
        {isShooterWinOutcome(rack.outcome)
          ? outcomeLabel
          : t('liveScoring.gameOverSheet.foul', {
              name: names[getOtherSide(rack.winner)],
              outcome: outcomeLabel,
            })}
      </span>
    </span>
  );
};

interface RackStatsProps {
  rack: Rack;
}

// The rack's tag (BR, 8OB, E8, …), then its innings and each player's defensive shots.
const RackStats = ({ rack }: RackStatsProps) => {
  const { t } = useTranslation();
  const tag = getOutcomeTag(rack.outcome);

  return (
    <span className="flex shrink-0 flex-col items-end gap-1">
      {tag !== null && (
        <span className="inline-flex h-5 items-center rounded-md bg-primary-soft px-1.5 text-[11px] font-bold tracking-wide text-primary">
          {tag}
        </span>
      )}
      <span className="tabular text-xs text-muted-foreground">
        {t('liveScoring.racks.line', {
          innings: rack.innings,
          home: rack.defensiveShots.HOME,
          away: rack.defensiveShots.AWAY,
        })}
      </span>
    </span>
  );
};

interface RackRowProps {
  rack: Rack;
  names: PerSide<string>;
}

const RackRow = ({ rack, names }: RackRowProps) => {
  return (
    <li className="flex items-center gap-3 rounded-card border border-line bg-card px-3 py-2.5">
      <RackNumber no={rack.no} />
      <RackSummary rack={rack} names={names} />
      <RackStats rack={rack} />
    </li>
  );
};

interface ScoreRacksProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
}

// The racks played so far: who won each, how it ended, its innings and defensive shots.
export const ScoreRacks = ({ state, setup, names }: ScoreRacksProps) => {
  const { t } = useTranslation();
  const isHillHill = isOnHill(state, setup, 'HOME') && isOnHill(state, setup, 'AWAY');

  return (
    <section aria-labelledby="score-racks" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="score-racks" className="text-[15px] font-semibold">
          {t('liveScoring.racks.count', { count: state.racks.length, innings: state.matchInnings })}
        </h2>
        {isHillHill && <HillHillChip />}
      </div>
      <ol className="flex flex-col gap-2">
        {state.racks.map((rack) => (
          <RackRow key={rack.no} rack={rack} names={names} />
        ))}
      </ol>
    </section>
  );
};
