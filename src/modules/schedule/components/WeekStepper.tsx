import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { ChevronLeft, ChevronRight } from '@/components/icons';
import { Button } from '@/components/ui/button';

import type { ScheduleWeek } from '../utils/season-grid';

interface WeekStepperProps {
  weeks: ScheduleWeek[];
  selectedWeekNo: number;
  issueWeekNos: ReadonlySet<number>;
  title: string;
  onSelect: (weekNo: number) => void;
}

// The phone's week picker: one week at a time, with a dot per week below.
export const WeekStepper = ({
  weeks,
  selectedWeekNo,
  issueWeekNos,
  title,
  onSelect,
}: WeekStepperProps) => {
  const { t } = useTranslation();
  const index = weeks.findIndex((week) => week.weekNo === selectedWeekNo);
  const previous = weeks[index - 1];
  const next = weeks[index + 1];

  const handleSelect = (week: ScheduleWeek | undefined) => {
    return () => {
      if (week) {
        onSelect(week.weekNo);
      }
    };
  };

  return (
    <div className="flex flex-col gap-2 rounded-card border bg-card p-2">
      <div className="flex items-center gap-1">
        <Button
          variant="secondary"
          size="icon"
          className="size-touch"
          disabled={!previous}
          aria-label={t('schedule.weeks.previous')}
          onClick={handleSelect(previous)}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <h2 aria-live="polite" className="grow text-center text-body-lg font-semibold">
          {title}
        </h2>
        <Button
          variant="secondary"
          size="icon"
          className="size-touch"
          disabled={!next}
          aria-label={t('schedule.weeks.next')}
          onClick={handleSelect(next)}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
      <div aria-hidden className="flex flex-wrap items-center justify-center gap-1 pb-0.5">
        {weeks.map((week) => (
          <span
            key={week.weekNo}
            className={cn(
              'h-1.5 rounded-full',
              week.weekNo === selectedWeekNo ? 'w-4 bg-primary' : 'w-1.5 bg-input',
              week.weekNo !== selectedWeekNo && issueWeekNos.has(week.weekNo) && 'bg-destructive',
            )}
          />
        ))}
      </div>
    </div>
  );
};
