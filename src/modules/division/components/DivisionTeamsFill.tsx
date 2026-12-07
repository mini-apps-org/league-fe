import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { Division } from '../services/division.type';
import { getTeamFillPercent, isDivisionFull } from '../utils/division-nights';

interface DivisionTeamsFillProps {
  division: Division;
}

// "6 / 8" over a bar: blue once full, yellow while slots are open. No team limit, no bar.
export const DivisionTeamsFill = ({ division }: DivisionTeamsFillProps) => {
  const { t } = useTranslation();
  const fillPercent = getTeamFillPercent(division);

  if (division.max_teams === null || fillPercent === null) {
    return (
      <span className="tabular text-sm">
        {t('divisions.list.teamsNoLimit', { count: division.team_count })}
      </span>
    );
  }

  return (
    <span className="flex w-24 flex-col gap-1">
      <span className="tabular text-sm">
        {t('divisions.list.teams', { count: division.team_count, max: division.max_teams })}
      </span>
      <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
        <span
          className={cn(
            'block h-full rounded-full',
            isDivisionFull(division) ? 'bg-primary' : 'bg-highlight',
          )}
          style={{ width: `${fillPercent}%` }}
        />
      </span>
    </span>
  );
};
