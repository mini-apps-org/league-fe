import { useTranslation } from 'react-i18next';

import type { AffectedDivision } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';

interface AffectedDivisionsProps {
  divisions: AffectedDivision[];
}

// What a changed holiday means for each division: league-be never moves a match for it.
export const AffectedDivisions = ({ divisions }: AffectedDivisionsProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      <p>
        <span className="block font-semibold">
          {t('schedule.noPlay.affectedTitle', { count: divisions.length })}
        </span>
        <span className="text-body-sm text-muted-foreground">
          {t('schedule.noPlay.affectedBody')}
        </span>
      </p>
      <ul className="divide-y rounded-lg border">
        {divisions.map((division) => (
          <li key={division.division_id} className="flex flex-col gap-0.5 px-3 py-2.5">
            <span className="font-medium">{division.division_name}</span>
            <span className="text-body-sm text-muted-foreground">
              {division.play_dates
                .map((playDate) => formatPlayDate(playDate, 'weekday'))
                .join(', ')}
            </span>
            <span className="text-body-sm">
              {t(`schedule.noPlay.affected.${division.schedule_state}`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
