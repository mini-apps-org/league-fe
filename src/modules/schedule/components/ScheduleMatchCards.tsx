import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import { Lock } from '@/components/icons';
import { Button } from '@/components/ui/button';

import type { ScheduleTeam } from '../services/schedule.type';
import { MatchStatusBadge } from './MatchStatusBadge';
import type { MatchRow } from './ScheduleWeekMatches';

const SIDE_CLASS = {
  home: 'bg-primary-soft text-primary-soft-foreground',
  away: 'border text-muted-foreground',
} as const;

interface TeamLineProps {
  team: ScheduleTeam;
  side: keyof typeof SIDE_CLASS;
  hasIssue: boolean;
}

const TeamLine = ({ team, side, hasIssue }: TeamLineProps) => {
  const { t } = useTranslation();

  return (
    <span className={cn('flex items-center gap-2.5', hasIssue && 'text-warning-soft-foreground')}>
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold',
          SIDE_CLASS[side],
        )}
      >
        <span aria-hidden>{t(`schedule.match.${side}Short`)}</span>
        <span className="sr-only">{t(`schedule.match.${side}`)}</span>
      </span>
      <span className="min-w-0 text-body-lg font-semibold">{team.name}</span>
    </span>
  );
};

interface ScheduleMatchCardsProps {
  rows: MatchRow[];
  byes: string[];
  onEdit?: (matchId: string) => void;
}

export const ScheduleMatchCards = ({ rows, byes, onEdit }: ScheduleMatchCardsProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      {rows.length === 0 && (
        <p className="py-6 text-center text-muted-foreground">{t('schedule.weeks.noMatches')}</p>
      )}
      {rows.map(({ match, number, movedTo, isNotPlayed, issueTeamIds }) => (
        <article key={match.id} className="overflow-hidden rounded-card border bg-card">
          <div className="flex items-center justify-between gap-2 px-3.5 pt-2.5">
            <h3 className="text-body-sm text-muted-foreground">
              {t('schedule.match.numberLabel', { n: number })}
            </h3>
            <MatchStatusBadge match={match} isNotPlayed={isNotPlayed} />
          </div>
          <div
            className={cn(
              'flex flex-col gap-1.5 px-3.5 pt-2 pb-2.5',
              issueTeamIds.size > 0 && 'bg-warning-soft/50',
            )}
          >
            <TeamLine
              team={match.home_team}
              side="home"
              hasIssue={issueTeamIds.has(match.home_team.id)}
            />
            <TeamLine
              team={match.away_team}
              side="away"
              hasIssue={issueTeamIds.has(match.away_team.id)}
            />
          </div>
          <div className="flex min-h-11 items-center gap-2 border-t bg-muted/50 pr-1.5 pl-3.5 text-body-sm text-muted-foreground">
            <span className="flex min-w-0 grow flex-col">
              <span className="truncate">{match.venue?.name ?? t('schedule.match.noVenue')}</span>
              {movedTo !== null && <span className="truncate text-xs">{movedTo}</span>}
            </span>
            {match.is_locked && (
              <span className="flex items-center gap-1 px-2.5">
                <Lock className="size-3.5" aria-hidden />
                {t('schedule.match.locked')}
              </span>
            )}
            {!match.is_locked && onEdit !== undefined && (
              <Button
                variant="ghost"
                className="min-h-touch text-primary-text"
                aria-label={t('schedule.match.editLabel', {
                  n: number,
                  home: match.home_team.name,
                  away: match.away_team.name,
                })}
                onClick={() => {
                  onEdit(match.id);
                }}
              >
                {t('schedule.match.edit')}
              </Button>
            )}
          </div>
        </article>
      ))}
      {byes.map((bye) => (
        <p key={bye} className="rounded-card border border-dashed p-3.5 text-muted-foreground">
          {bye}
        </p>
      ))}
    </div>
  );
};
