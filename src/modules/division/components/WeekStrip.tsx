import { cn } from 'cn';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { useIsMobile } from '@/shared/hooks/useMobile';

import { useDivisionLabels } from '../hooks/useDivisionLabels';
import type { Division, DivisionStatus } from '../services/division.type';
import { PLAY_DAYS } from '../utils/division-filters';
import { type DivisionNight, getDivisionNights, getWeekSummary } from '../utils/division-nights';
import { getDivisionPath } from '../utils/division-paths';

// Yellow (warning) is open for teams and blue is in play, as the canvas has them; the rest stay plain.
const CHIP_CLASS: Record<DivisionStatus, string> = {
  DRAFT: 'border-border bg-card text-foreground',
  OPEN: 'border-warning bg-warning-soft text-warning-soft-foreground',
  IN_PLAY: 'border-primary-border bg-primary-soft text-primary-soft-foreground',
  COMPLETED: 'border-border bg-card text-muted-foreground',
};

interface DivisionChipProps {
  division: Division;
}

const DivisionChip = ({ division }: DivisionChipProps) => {
  const { t } = useTranslation();
  const teams =
    division.max_teams === null
      ? t('divisions.strip.teamsNoLimit', { count: division.team_count })
      : t('divisions.strip.teams', { count: division.team_count, max: division.max_teams });

  return (
    <Link
      to={getDivisionPath(division.id)}
      className={cn(
        'flex min-w-0 flex-col gap-0.5 rounded-md border px-2 py-1.5 text-xs',
        CHIP_CLASS[division.status],
      )}
    >
      <span className="truncate font-semibold">{division.name}</span>
      <span className="tabular truncate">
        {division.start_time ?? t('divisions.strip.noTime')} · {teams}
      </span>
    </Link>
  );
};

interface NightsProps {
  nights: DivisionNight[];
}

const NightColumns = ({ nights }: NightsProps) => {
  const { t } = useTranslation();
  const { getNightLabel } = useDivisionLabels();

  return (
    <ul className={cn('grid gap-2', nights.length > 7 ? 'grid-cols-8' : 'grid-cols-7')}>
      {nights.map((night) => (
        <li key={night.playDay ?? 'none'} className="flex min-w-0 flex-col gap-1.5">
          <span className="truncate text-xs font-medium text-muted-foreground">
            {getNightLabel(night.playDay)}
          </span>
          {night.divisions.length === 0 ? (
            <span className="rounded-md border border-dashed border-border px-2 py-1.5 text-xs text-muted-foreground">
              {t('divisions.strip.noDivision')}
            </span>
          ) : (
            night.divisions.map((division) => (
              <DivisionChip key={division.id} division={division} />
            ))
          )}
        </li>
      ))}
    </ul>
  );
};

interface WeekStripProps {
  // The whole session, never the filtered rows: the strip shows which nights are taken.
  divisions: Division[];
}

// The phone's strip: one cell per weekday with its count, read out as one sentence.
const CompactNights = ({ divisions }: WeekStripProps) => {
  const { t } = useTranslation();
  const weekCounts = PLAY_DAYS.map((playDay) => {
    return {
      playDay,
      count: divisions.filter((division) => division.play_day === playDay).length,
    };
  });
  const spokenNights = weekCounts
    .map(({ playDay, count }) => {
      return t('divisions.strip.compactNight', { day: t(`common.weekday.${playDay}`), count });
    })
    .join(', ');

  return (
    <div
      role="img"
      aria-label={t('divisions.strip.compactLabel', { nights: spokenNights })}
      className="grid grid-cols-7 gap-1"
    >
      {weekCounts.map(({ playDay, count }) => (
        <span
          key={playDay}
          className={cn(
            'flex flex-col items-center rounded-md border py-1.5 text-xs',
            count > 0 ? 'border-primary-border bg-primary-soft' : 'border-border',
          )}
        >
          <span className="text-muted-foreground">{t(`common.weekdayShort.${playDay}`)}</span>
          <span className="tabular font-semibold">{count}</span>
        </span>
      ))}
    </div>
  );
};

export const WeekStrip = ({ divisions }: WeekStripProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const titleId = useId();
  const summary = getWeekSummary(divisions);
  const summaryParts = [
    t('divisions.strip.divisions', { count: summary.divisionCount }),
    summary.totalSlots > 0
      ? t('divisions.strip.slots', { filled: summary.filledSlots, total: summary.totalSlots })
      : null,
    t('divisions.strip.open', { count: summary.openCount }),
  ].filter((part) => part !== null);

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-card border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id={titleId} className="text-sm font-semibold">
          {t('divisions.strip.title')}
        </h2>
        <p className="tabular text-xs text-muted-foreground">{summaryParts.join(' · ')}</p>
      </div>
      {isMobile ? (
        <CompactNights divisions={divisions} />
      ) : (
        <NightColumns nights={getDivisionNights(divisions)} />
      )}
    </section>
  );
};
