import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { Lock, Pencil } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { MatchStatusBadge } from './MatchStatusBadge';
import type { MatchRow } from './ScheduleWeekMatches';

const COLUMN_COUNT = 7;

interface ScheduleWeekTableProps {
  label: string;
  rows: MatchRow[];
  byes: string[];
  onEdit?: (matchId: string) => void;
}

export const ScheduleWeekTable = ({ label, rows, byes, onEdit }: ScheduleWeekTableProps) => {
  const { t } = useTranslation();

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table aria-label={label} className="table-fixed">
        <TableHeader className="bg-muted text-xs [&_th]:text-muted-foreground">
          <TableRow>
            <TableHead className="w-10">{t('schedule.match.number')}</TableHead>
            <TableHead>{t('schedule.match.home')}</TableHead>
            <TableHead className="w-10" />
            <TableHead>{t('schedule.match.away')}</TableHead>
            <TableHead>{t('schedule.match.venue')}</TableHead>
            <TableHead className="w-36">{t('schedule.match.status')}</TableHead>
            <TableHead className="w-13">
              <span className="sr-only">{t('schedule.match.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ match, number, movedTo, isNotPlayed, issueTeamIds }) => {
            const getTeamClass = (teamId: string): string => {
              return cn(
                'truncate font-semibold',
                issueTeamIds.has(teamId) && 'text-warning-soft-foreground',
              );
            };

            return (
              <TableRow
                key={match.id}
                className={cn('h-14', issueTeamIds.size > 0 && 'bg-warning-soft/50')}
              >
                <TableCell className="tabular text-muted-foreground">{number}</TableCell>
                <TableCell className={getTeamClass(match.home_team.id)}>
                  {match.home_team.name}
                </TableCell>
                <TableCell className="text-center text-xs text-muted-foreground">
                  {t('schedule.match.versus')}
                </TableCell>
                <TableCell className={getTeamClass(match.away_team.id)}>
                  {match.away_team.name}
                </TableCell>
                <TableCell className="truncate text-body-sm">
                  {match.venue?.name ?? (
                    <span className="text-warning-soft-foreground">
                      {t('schedule.match.noVenue')}
                    </span>
                  )}
                  {movedTo !== null && (
                    <span className="block truncate text-xs text-muted-foreground">{movedTo}</span>
                  )}
                </TableCell>
                <TableCell>
                  <MatchStatusBadge match={match} isNotPlayed={isNotPlayed} />
                </TableCell>
                <TableCell>
                  {match.is_locked && (
                    <span
                      role="img"
                      aria-label={t('schedule.match.lockedLabel')}
                      title={t('schedule.match.lockedLabel')}
                      className="flex size-9 items-center justify-center text-muted-foreground"
                    >
                      <Lock className="size-4" aria-hidden />
                    </span>
                  )}
                  {!match.is_locked && onEdit !== undefined && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('schedule.match.editLabel', {
                        n: number,
                        home: match.home_team.name,
                        away: match.away_team.name,
                      })}
                      onClick={() => {
                        onEdit(match.id);
                      }}
                    >
                      <Pencil aria-hidden />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMN_COUNT} className="py-6 text-center text-muted-foreground">
                {t('schedule.weeks.noMatches')}
              </TableCell>
            </TableRow>
          )}
          {byes.map((bye) => (
            <TableRow key={bye} className="h-11">
              <TableCell />
              <TableCell
                colSpan={COLUMN_COUNT - 1}
                className="whitespace-normal text-muted-foreground"
              >
                {bye}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
