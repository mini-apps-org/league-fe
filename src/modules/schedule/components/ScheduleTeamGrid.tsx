import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { DivisionSchedule } from '../services/schedule.type';
import { getSeasonGrid, getShortCodeStart, type SeasonGridCell } from '../utils/season-grid';

const CELL_CLASS: Record<SeasonGridCell['kind'], string> = {
  HOME: 'border-primary-border bg-primary-soft text-primary-soft-foreground',
  AWAY: 'bg-card',
  BYE: 'border-muted bg-muted text-muted-foreground',
  NONE: 'border-warning-border bg-warning-soft text-warning-soft-foreground',
  MULTIPLE: 'border-warning-border bg-warning-soft text-warning-soft-foreground',
};

interface ScheduleTeamGridProps {
  schedule: DivisionSchedule;
  selectedWeekNo: number;
}

// The whole season, a team per row. The team column stays put while the weeks scroll.
export const ScheduleTeamGrid = ({ schedule, selectedWeekNo }: ScheduleTeamGridProps) => {
  const { t } = useTranslation();
  const rows = getSeasonGrid(schedule);
  const codeStart = getShortCodeStart(rows.map((row) => row.team));
  const weekNos = rows[0]?.cells.map((cell) => cell.weekNo) ?? [];

  const getCellText = ({ kind, opponent }: SeasonGridCell) => {
    if (kind === 'BYE') {
      return { code: '–', side: t('schedule.grid.bye') };
    }

    if (kind === 'NONE') {
      return { code: '–', side: t('schedule.grid.none') };
    }

    const code = opponent?.code.slice(codeStart);

    if (kind === 'MULTIPLE') {
      return { code, side: '!' };
    }

    return {
      code,
      side: t(kind === 'HOME' ? 'schedule.match.homeShort' : 'schedule.match.awayShort'),
    };
  };

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table
        aria-label={t('schedule.grid.label')}
        className="tabular w-full border-separate border-spacing-0"
      >
        <thead className="text-xs text-muted-foreground">
          <tr className="h-9">
            <th scope="col" className="sticky left-0 z-10 w-43 border-b bg-muted px-3 text-left">
              {t('schedule.grid.team')}
            </th>
            {weekNos.map((weekNo) => (
              <th
                key={weekNo}
                scope="col"
                className={cn(
                  'min-w-10 border-b bg-muted font-medium',
                  weekNo === selectedWeekNo && 'bg-primary-soft font-bold text-primary-text',
                )}
              >
                {t('schedule.weeks.short', { week: weekNo })}
              </th>
            ))}
            <th scope="col" className="min-w-16 border-b bg-muted font-medium">
              {t('schedule.grid.totals')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ team, cells, homeCount, awayCount }) => (
            <tr key={team.id} className="group h-11">
              <th
                scope="row"
                className="sticky left-0 z-10 max-w-43 truncate border-b bg-card px-3 text-left text-body-sm font-semibold group-last:border-b-0"
              >
                {team.name}
              </th>
              {cells.map((cell) => {
                const { code, side } = getCellText(cell);

                return (
                  <td key={cell.weekNo} className="border-b px-0.5 py-1 group-last:border-b-0">
                    <span
                      className={cn(
                        'flex h-9 flex-col items-center justify-center rounded-md border leading-tight',
                        CELL_CLASS[cell.kind],
                      )}
                    >
                      <span aria-hidden className="font-mono text-micro">
                        {code}
                      </span>
                      <span aria-hidden className="text-[0.625rem] font-semibold">
                        {side}
                      </span>
                      <span className="sr-only">
                        {t(`schedule.grid.cell.${cell.kind}`, {
                          week: cell.weekNo,
                          opponent: cell.opponent?.name ?? '',
                        })}
                      </span>
                    </span>
                  </td>
                );
              })}
              <td className="border-b text-center text-xs text-muted-foreground group-last:border-b-0">
                <span aria-hidden>{`${homeCount} · ${awayCount}`}</span>
                <span className="sr-only">
                  {t('schedule.grid.totalsLabel', { home: homeCount, away: awayCount })}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
