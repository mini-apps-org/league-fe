import { cn } from 'cn';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { ScheduleNight } from '../services/schedule.type';
import { formatPlayDate } from '../utils/league-time';

const CHIP_CLASS =
  'relative flex h-13 min-w-13 flex-1 flex-col items-center justify-center rounded-lg border';

interface WeekChipsProps {
  calendar: ScheduleNight[];
  selectedWeekNo: number;
  // Null when no week is being played, as in a draft.
  currentWeekNo: number | null;
  issueWeekNos: ReadonlySet<number>;
  onSelect: (weekNo: number) => void;
}

// One chip per night. A long season scrolls sideways, with the open week kept in view.
export const WeekChips = ({
  calendar,
  selectedWeekNo,
  currentWeekNo,
  issueWeekNos,
  onSelect,
}: WeekChipsProps) => {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>('[aria-pressed="true"]');

    if (list && chip) {
      list.scrollTo({ left: chip.offsetLeft - (list.clientWidth - chip.clientWidth) / 2 });
    }
  }, [selectedWeekNo]);

  return (
    <div
      ref={listRef}
      role="group"
      aria-label={t('schedule.weeks.label')}
      className="relative flex gap-1 overflow-x-auto p-1"
    >
      {calendar.map(({ week_no: weekNo, play_date: playDate, reason }) => {
        const date = formatPlayDate(playDate, 'short');

        if (weekNo === null) {
          return (
            <span
              key={playDate}
              role="note"
              title={reason ?? undefined}
              aria-label={t('schedule.weeks.noPlayLabel', { date, reason: reason ?? '' })}
              className={cn(CHIP_CLASS, 'border-dashed text-muted-foreground')}
            >
              <span className="text-xs">{t('schedule.weeks.noPlay')}</span>
              <span className="text-xs whitespace-nowrap">{date}</span>
            </span>
          );
        }

        const isSelected = weekNo === selectedWeekNo;
        const hasIssue = issueWeekNos.has(weekNo);
        const isCurrent = weekNo === currentWeekNo;
        const isPast = currentWeekNo !== null && weekNo < currentWeekNo;
        const label = [
          t('schedule.weeks.chipLabel', { week: weekNo, date }),
          hasIssue ? t('schedule.weeks.hasIssue') : '',
          isCurrent ? t('schedule.weeks.thisWeek') : '',
        ];

        return (
          <button
            key={playDate}
            type="button"
            aria-pressed={isSelected}
            aria-label={label.filter((part) => part !== '').join(', ')}
            className={cn(
              CHIP_CLASS,
              'tabular outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              !isSelected && !hasIssue && 'hover:bg-muted',
              !isSelected && !hasIssue && (isPast ? 'bg-muted/60' : 'bg-card'),
              !isSelected && hasIssue && 'border-warning-border bg-warning-soft',
              isSelected && 'border-primary bg-primary text-primary-foreground',
            )}
            onClick={() => {
              onSelect(weekNo);
            }}
          >
            <span className="text-body-sm font-semibold">
              {t('schedule.weeks.short', { week: weekNo })}
            </span>
            <span
              className={cn('text-xs whitespace-nowrap', !isSelected && 'text-muted-foreground')}
            >
              {date}
            </span>
            {(hasIssue || (isCurrent && !isSelected)) && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-1 right-1 size-1.5 rounded-full',
                  hasIssue ? 'bg-destructive' : 'bg-primary',
                  isSelected && 'ring-1 ring-primary-foreground',
                )}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
