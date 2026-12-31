import { cn } from 'cn';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import type { MatchSide } from '../services/match.type';
import { getOtherSide } from '../utils/coin';
import type { MatchSetup, MatchState, PerSide } from '../utils/compute-match';
import type { RackOutcome } from '../utils/rack-outcome';
import {
  BREAK_OUTCOMES,
  canScoreBreakOutcome,
  getOutcomeTag,
  getRackPreview,
  isShooterWinOutcome,
  SHOOTER_LOSES_OUTCOMES,
  SHOOTER_WINS_OUTCOMES,
} from '../utils/rack-outcome';

interface OutcomeTagProps {
  outcome: RackOutcome;
}

// BR, 8OB in blue for the shooter; E8, S8, 8WP in red for their fouls. A plain 8 has none.
const OutcomeTag = ({ outcome }: OutcomeTagProps) => {
  const tag = getOutcomeTag(outcome);

  if (tag === null) {
    return null;
  }

  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-micro font-bold tracking-wide',
        isShooterWinOutcome(outcome)
          ? 'bg-primary-soft text-primary-soft-foreground'
          : 'bg-destructive-soft text-destructive-soft-foreground',
      )}
    >
      {tag}
    </span>
  );
};

interface OutcomeOptionProps {
  outcome: RackOutcome;
  shooterName: string;
  winnerName: string;
  isSelected: boolean;
  isDisabled: boolean;
  onSelect: (outcome: RackOutcome) => void;
}

// One way the rack can end, as a radio row: what happened, who wins the rack, its tag.
const OutcomeOption = ({
  outcome,
  shooterName,
  winnerName,
  isSelected,
  isDisabled,
  onSelect,
}: OutcomeOptionProps) => {
  const { t } = useTranslation();
  const outcomeLabel = t(`liveScoring.outcome.${outcome}`);

  return (
    <label
      className={cn(
        'flex min-h-14 items-center gap-3 rounded-card border px-3.5 py-2',
        isSelected ? 'border-primary bg-primary-soft' : 'border-border',
        isDisabled ? 'cursor-not-allowed bg-muted text-muted-foreground' : 'cursor-pointer',
      )}
    >
      <input
        type="radio"
        name="rack-outcome"
        className="size-5 shrink-0 accent-primary"
        checked={isSelected}
        disabled={isDisabled}
        onChange={() => {
          onSelect(outcome);
        }}
      />
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="font-semibold">
          {isShooterWinOutcome(outcome)
            ? outcomeLabel
            : t('liveScoring.gameOverSheet.foul', { name: shooterName, outcome: outcomeLabel })}
        </span>
        <span className="text-xs text-muted-foreground">
          {isDisabled
            ? t('liveScoring.gameOverSheet.firstTurnOnly')
            : t('liveScoring.gameOverSheet.winsRack', { name: winnerName })}
        </span>
      </span>
      <OutcomeTag outcome={outcome} />
    </label>
  );
};

interface RackPreviewNoteProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  outcome: RackOutcome;
}

// Where the picked ending leaves the match: moves on, on the hill, or wins it.
const RackPreviewNote = ({ state, setup, names, outcome }: RackPreviewNoteProps) => {
  const { t } = useTranslation();
  const { winner, games, result } = getRackPreview(state, setup, outcome);
  const name = names[winner];
  const race = setup.races[winner];

  const getMessage = (): string => {
    switch (result) {
      case 'WINS_MATCH':
        return t('liveScoring.gameOverSheet.winsMatch', {
          name,
          games,
          other: state.games[getOtherSide(winner)],
        });
      case 'ON_HILL':
        return t('liveScoring.gameOverSheet.onHill', { name, games, race });
      case 'MOVES_ON':
        return t('liveScoring.gameOverSheet.movesTo', { name, games, race });
    }
  };

  return (
    <p
      role="status"
      className="mt-1.5 rounded-card border border-warning-border bg-warning-soft px-3 py-2.5 text-body-sm text-warning-soft-foreground"
    >
      {getMessage()}
    </p>
  );
};

interface OutcomeGroup {
  winner: MatchSide;
  outcomes: RackOutcome[];
}

interface GameOverDrawerProps {
  state: MatchState;
  setup: MatchSetup;
  names: PerSide<string>;
  onSave: (outcome: RackOutcome) => void;
  onClose: () => void;
}

// How the rack ended. Shooter-wins endings first, then the shooter's fouls on the 8, which
// give the rack to the other player. BR and 8OB only on the breaker's first turn.
export const GameOverDrawer = ({ state, setup, names, onSave, onClose }: GameOverDrawerProps) => {
  const { t } = useTranslation();
  const [outcome, setOutcome] = useState<RackOutcome | null>(null);
  const shooter = state.shooter;
  const canBreakOutcome = canScoreBreakOutcome(state);

  const groups: OutcomeGroup[] = [
    { winner: shooter, outcomes: SHOOTER_WINS_OUTCOMES },
    { winner: getOtherSide(shooter), outcomes: SHOOTER_LOSES_OUTCOMES },
  ];

  return (
    <ResponsiveDrawer
      title={t('liveScoring.gameOver')}
      description={t('liveScoring.gameOverSheet.description', {
        n: state.racks.length + 1,
        name: names[shooter],
      })}
      footer={
        <>
          <Button
            type="button"
            size="lg"
            disabled={!outcome}
            onClick={() => {
              if (outcome) {
                onSave(outcome);
              }
            }}
          >
            {t('liveScoring.gameOverSheet.save')}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            {t('common.cancel')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-2">
        {groups.map((group) => (
          <fieldset key={group.winner} className="flex min-w-0 flex-col gap-2">
            <legend className="mt-2 mb-2 text-body-sm font-semibold text-muted-foreground">
              {t('liveScoring.gameOverSheet.winsRack', { name: names[group.winner] })}
            </legend>
            {group.outcomes.map((option) => (
              <OutcomeOption
                key={option}
                outcome={option}
                shooterName={names[shooter]}
                winnerName={names[group.winner]}
                isSelected={outcome === option}
                isDisabled={BREAK_OUTCOMES.includes(option) && !canBreakOutcome}
                onSelect={setOutcome}
              />
            ))}
          </fieldset>
        ))}
        {outcome && <RackPreviewNote state={state} setup={setup} names={names} outcome={outcome} />}
      </div>
    </ResponsiveDrawer>
  );
};
