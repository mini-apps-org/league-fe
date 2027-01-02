import { cn } from 'cn';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChevronDown } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ResponsiveDrawer } from '@/shared/components/ResponsiveDrawer';
import { useIsMobile } from '@/shared/hooks/useMobile';

import { useScheduleLabels } from '../hooks/useScheduleLabels';
import type { SessionSchedule } from '../services/schedule.type';
import { ScheduleStateBadge } from './ScheduleStateBadge';

const CARD_CLASS =
  'rounded-card border bg-card text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary-soft/40 aria-pressed:ring-1 aria-pressed:ring-primary';

interface ScheduleDivisionTabsProps {
  divisions: SessionSchedule[];
  selected: SessionSchedule;
  onSelect: (divisionId: string) => void;
}

// Desktop shows every division as a card; a phone shows the open one and picks from a sheet.
export const ScheduleDivisionTabs = ({
  divisions,
  selected,
  onSelect,
}: ScheduleDivisionTabsProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const { getDivisionLine } = useScheduleLabels();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const closeSheet = () => {
    setIsSheetOpen(false);
  };

  if (!isMobile) {
    return (
      <div
        role="group"
        aria-label={t('schedule.divisions.label')}
        className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-2.5"
      >
        {divisions.map((division) => (
          <button
            key={division.division_id}
            type="button"
            aria-pressed={division.division_id === selected.division_id}
            className={cn(CARD_CLASS, 'flex min-h-19 flex-col items-start gap-1 px-3.5 py-3')}
            onClick={() => {
              onSelect(division.division_id);
            }}
          >
            <span className="grow font-semibold">{division.division_name}</span>
            <ScheduleStateBadge division={division} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t('schedule.divisions.change', { name: selected.division_name })}
        className={cn(CARD_CLASS, 'flex min-h-16 w-full items-center gap-2.5 px-3.5 py-2.5')}
        onClick={() => {
          setIsSheetOpen(true);
        }}
      >
        <span className="min-w-0 grow text-body-lg font-semibold">{selected.division_name}</span>
        <ScheduleStateBadge division={selected} />
        <ChevronDown className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </button>
      {isSheetOpen && (
        <ResponsiveDrawer
          title={t('schedule.divisions.choose')}
          footer={
            <Button variant="outline" onClick={closeSheet}>
              {t('common.cancel')}
            </Button>
          }
          onClose={closeSheet}
        >
          <div className="flex flex-col gap-2 p-px">
            {divisions.map((division) => (
              <button
                key={division.division_id}
                type="button"
                aria-pressed={division.division_id === selected.division_id}
                className={cn(CARD_CLASS, 'flex min-h-16 items-center gap-2.5 px-3 py-2')}
                onClick={() => {
                  onSelect(division.division_id);
                  closeSheet();
                }}
              >
                <span className="flex min-w-0 grow flex-col">
                  <span className="font-semibold">{division.division_name}</span>
                  <span className="text-body-sm text-muted-foreground">
                    {getDivisionLine(division)}
                  </span>
                </span>
                <ScheduleStateBadge division={division} />
              </button>
            ))}
          </div>
        </ResponsiveDrawer>
      )}
    </>
  );
};
