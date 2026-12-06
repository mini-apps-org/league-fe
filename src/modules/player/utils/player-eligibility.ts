import type { Player } from '../services/player.type';

export type EligibilityCheck = 'fees' | 'division';

export type EligibilityResult = 'pass' | 'fail' | 'pending';

export interface EligibilityRow {
  check: EligibilityCheck;
  result: EligibilityResult;
}

// What the profile alone can prove before an add: fees paid, and no other active team in the
// chosen division. Roster room and the division's rules are league-be's to answer on the add.
export const getEligibility = (player: Player, divisionId: string): EligibilityRow[] => {
  const hasDivision = divisionId !== '';
  const isInDivision = (player.active_teams ?? []).some((team) => team.division_id === divisionId);

  const getDivisionResult = (): EligibilityResult => {
    if (!hasDivision) {
      return 'pending';
    }

    return isInDivision ? 'fail' : 'pass';
  };

  return [
    { check: 'fees', result: player.is_paid ? 'pass' : 'fail' },
    { check: 'division', result: getDivisionResult() },
  ];
};

export const isEligible = (rows: EligibilityRow[]): boolean => {
  return rows.every((row) => row.result === 'pass');
};
