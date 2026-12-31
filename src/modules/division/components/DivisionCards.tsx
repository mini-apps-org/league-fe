import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { useDivisionLabels } from '../hooks/useDivisionLabels';
import type { Division } from '../services/division.type';
import { getDivisionPath } from '../utils/division-paths';
import { DivisionStatusBadge } from './DivisionStatusBadge';
import { DivisionTeamsFill } from './DivisionTeamsFill';

interface DivisionCardsProps {
  divisions: Division[];
}

// The phone layout of the Divisions list: one card per division, the name opens its details.
export const DivisionCards = ({ divisions }: DivisionCardsProps) => {
  const { t } = useTranslation();
  const { getFormatLabel, getNightLabel } = useDivisionLabels();

  return (
    <ul className="flex flex-col gap-2">
      {divisions.map((division) => {
        const night = getNightLabel(division.play_day);

        return (
          <li
            key={division.id}
            className="flex flex-col gap-2 rounded-card border border-border bg-card p-3"
          >
            <span className="flex items-start justify-between gap-2">
              <Link to={getDivisionPath(division.id)} className="min-w-0 font-medium">
                {division.name}
              </Link>
              <DivisionStatusBadge status={division.status} />
            </span>
            <span className="tabular text-sm text-muted-foreground">
              {t('divisions.list.formatAndNight', {
                format: getFormatLabel(division.format),
                night:
                  division.start_time === null
                    ? night
                    : t('divisions.list.nightAndTime', { night, time: division.start_time }),
              })}
            </span>
            <DivisionTeamsFill division={division} />
          </li>
        );
      })}
    </ul>
  );
};
