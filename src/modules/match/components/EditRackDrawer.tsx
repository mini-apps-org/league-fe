import { cn } from 'cn';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';

import type { MatchSide } from '../services/match.type';
import type { MatchSetup, MatchState, PerSide, Rack } from '../utils/compute-match';
import { editRack, getRackShooter, isValidRackEdit } from '../utils/edit-rack';
import type { RackOutcome } from '../utils/rack-outcome';
import {
  isShooterWinOutcome,
  SHOOTER_LOSES_OUTCOMES,
  SHOOTER_WINS_OUTCOMES,
} from '../utils/rack-outcome';

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];
const ALL_OUTCOMES: RackOutcome[] = [...SHOOTER_WINS_OUTCOMES, ...SHOOTER_LOSES_OUTCOMES];

interface EditOptionProps {
  name: string;
  label: string;
  detail: string;
  isSelected: boolean;
  isDisabled?: boolean;
  onSelect: () => void;
}

const EditOption = ({ name, label, detail, isSelected, isDisabled, onSelect }: EditOptionProps) => {
  const inputId = useId();

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'flex min-h-14 items-center gap-3 rounded-card border px-3.5 py-2',
        isSelected ? 'border-primary bg-primary-soft' : 'border-border',
        isDisabled ? 'cursor-not-allowed bg-muted text-muted-foreground' : 'cursor-pointer',
      )}
    >
      <input
        id={inputId}
        type="radio"
        name={name}
        className="size-5 shrink-0 accent-primary"
        checked={isSelected}
        disabled={isDisabled}
        onChange={onSelect}
      />
      <span className="flex min-w-0 flex-1 flex-col leading-tight font-semibold">
        {label}
        <span className="text-xs font-normal text-muted-foreground">{detail}</span>
      </span>
    </label>
  );
};

interface EditRackDrawerProps {
  state: MatchState;
  setup: MatchSetup;
  rack: Rack;
  names: PerSide<string>;
  onSave: (edit: { winner: MatchSide; outcome: RackOutcome }) => void;
  onClose: () => void;
}

// Fixes a finished rack: who won it and how it ended. The preview shows the score the match
// recalculates to before the edit is saved.
export const EditRackDrawer = ({
  state,
  setup,
  rack,
  names,
  onSave,
  onClose,
}: EditRackDrawerProps) => {
  const { t } = useTranslation();
  const [winner, setWinner] = useState<MatchSide>(rack.winner);
  const [outcome, setOutcome] = useState<RackOutcome>(rack.outcome);

  const getOutcomeLabel = (forWinner: MatchSide, option: RackOutcome): string => {
    const outcomeLabel = t(`liveScoring.outcome.${option}`);

    return isShooterWinOutcome(option)
      ? outcomeLabel
      : t('liveScoring.gameOverSheet.foul', {
          name: names[getRackShooter(forWinner, option)],
          outcome: outcomeLabel,
        });
  };

  const isValid = isValidRackEdit(rack, winner, outcome);
  const isChanged = winner !== rack.winner || outcome !== rack.outcome;
  const preview = isValid ? editRack(state, setup, { rackNo: rack.no, winner, outcome }) : null;

  const handleWinnerChange = (side: MatchSide) => {
    setWinner(side);
    // A break outcome may not fit the new winner; a plain 8 always does.
    if (!isValidRackEdit(rack, side, outcome)) {
      setOutcome('MAKE_8');
    }
  };

  return (
    <ResponsiveDrawer
      title={t('liveScoring.editRack.title', { n: rack.no })}
      description={t('liveScoring.editRack.recorded', {
        name: names[rack.winner],
        outcome: getOutcomeLabel(rack.winner, rack.outcome),
      })}
      footer={
        <>
          <Button
            type="button"
            size="lg"
            disabled={!isValid || !isChanged}
            onClick={() => {
              onSave({ winner, outcome });
            }}
          >
            {t('liveScoring.editRack.save', { n: rack.no })}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            {t('common.cancel')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-2">
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-body-sm font-semibold text-muted-foreground">
            {t('liveScoring.editRack.winnerLegend')}
          </legend>
          {MATCH_SIDES.map((side) => (
            <EditOption
              key={side}
              name="edit-rack-winner"
              label={t('liveScoring.editRack.wonRack', { name: names[side], n: rack.no })}
              detail={getOutcomeLabel(side, outcome)}
              isSelected={winner === side}
              onSelect={() => {
                handleWinnerChange(side);
              }}
            />
          ))}
        </fieldset>
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mt-2 mb-2 text-body-sm font-semibold text-muted-foreground">
            {t('liveScoring.editRack.outcomeLegend')}
          </legend>
          {ALL_OUTCOMES.map((option) => {
            const isOptionValid = isValidRackEdit(rack, winner, option);

            return (
              <EditOption
                key={option}
                name="edit-rack-outcome"
                label={getOutcomeLabel(winner, option)}
                detail={
                  isOptionValid
                    ? t('liveScoring.gameOverSheet.winsRack', { name: names[winner] })
                    : t('liveScoring.editRack.breakOnly')
                }
                isSelected={outcome === option}
                isDisabled={!isOptionValid}
                onSelect={() => {
                  setOutcome(option);
                }}
              />
            );
          })}
        </fieldset>
        {preview && isChanged && (
          <p
            role="status"
            className="mt-1.5 rounded-card border border-warning-border bg-warning-soft px-3 py-2.5 text-body-sm text-warning-soft-foreground"
          >
            {t('liveScoring.editRack.recalc', {
              home: names.HOME,
              homeGames: preview.games.HOME,
              away: names.AWAY,
              awayGames: preview.games.AWAY,
            })}
            {preview.phase === 'DONE' &&
              preview.winner &&
              ` ${t('liveScoring.editRack.recalcWins', { name: names[preview.winner] })}`}
          </p>
        )}
      </div>
    </ResponsiveDrawer>
  );
};
