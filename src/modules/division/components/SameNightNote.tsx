import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Info } from '@/components/icons';

import { useDivisions } from '../services/division.hook';
import type { Division } from '../services/division.type';
import { SESSION_DIVISIONS_LIMIT } from '../utils/division-filters';
import { getSameNightDivisions } from '../utils/division-nights';
import { getDivisionPath } from '../utils/division-paths';

interface SameNightNoteProps {
  division: Division;
}

// Names the session's other divisions on this division's night. Hidden when there are none, when
// the night isn't set, and while the session's divisions load: it is a hint, not a blocker.
export const SameNightNote = ({ division }: SameNightNoteProps) => {
  const { t } = useTranslation();
  // Cached when coming from the list; from a deep link it loads beside the detail.
  const divisionsQuery = useDivisions({
    session_id: division.session_id,
    limit: SESSION_DIVISIONS_LIMIT,
  });
  const sameNight = getSameNightDivisions(divisionsQuery.data ?? [], division);

  if (division.play_day === null || sameNight.length === 0) {
    return null;
  }

  return (
    <p
      role="note"
      className="flex items-start gap-2 rounded-card bg-warning-soft p-3 text-sm text-warning-soft-foreground"
    >
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        {t('divisions.detail.sameNight.lead', {
          day: t(`common.weekday.${division.play_day}`),
          session: division.session_name,
        })}{' '}
        {sameNight.map((other, index) => (
          <Fragment key={other.id}>
            {index > 0 && ', '}
            <Link
              to={getDivisionPath(other.id)}
              className="font-medium underline underline-offset-4"
            >
              {other.start_time === null
                ? other.name
                : t('divisions.detail.sameNight.atTime', {
                    name: other.name,
                    time: other.start_time,
                  })}
            </Link>
          </Fragment>
        ))}
        {'. '}
        {t('divisions.detail.sameNight.rule')}
      </span>
    </p>
  );
};
