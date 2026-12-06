import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { Check, Clock, type LucideIcon, X } from '@/components/icons';

import type { EligibilityResult, EligibilityRow } from '../utils/player-eligibility';

interface EligibilityChecklistProps {
  rows: EligibilityRow[];
  // The team the player is already on in the chosen division, named on a failed check.
  clashingTeamName: string;
}

const RESULT_ICON: Record<EligibilityResult, LucideIcon> = {
  pass: Check,
  fail: X,
  pending: Clock,
};

const RESULT_CLASS: Record<EligibilityResult, string> = {
  pass: 'text-primary',
  fail: 'text-destructive',
  pending: 'text-muted-foreground',
};

export const EligibilityChecklist = ({ rows, clashingTeamName }: EligibilityChecklistProps) => {
  const { t } = useTranslation();

  const getRowLabel = (row: EligibilityRow): string => {
    if (row.check === 'fees') {
      return row.result === 'pass'
        ? t('players.addToTeam.checks.fees.pass')
        : t('players.addToTeam.checks.fees.fail');
    }

    if (row.result === 'fail') {
      return t('players.addToTeam.checks.division.fail', { team: clashingTeamName });
    }

    return row.result === 'pass'
      ? t('players.addToTeam.checks.division.pass')
      : t('players.addToTeam.checks.division.pending');
  };

  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-medium">{t('players.addToTeam.checksTitle')}</h4>
      <ul className="flex flex-col gap-2 text-sm">
        {rows.map((row) => {
          const Icon = RESULT_ICON[row.result];

          return (
            <li key={row.check} className="flex items-start gap-2">
              <Icon
                className={cn('mt-0.5 size-4 shrink-0', RESULT_CLASS[row.result])}
                aria-hidden
              />
              {getRowLabel(row)}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted-foreground">{t('players.addToTeam.serverNote')}</p>
    </div>
  );
};
