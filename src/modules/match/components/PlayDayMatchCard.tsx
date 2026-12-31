import { cn } from 'cn';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import type { LucideIcon } from '@/components/icons';
import {
  ChevronRight,
  CircleCheck,
  CloudUpload,
  Hourglass,
  Shield,
  UserPlus,
} from '@/components/icons';

import type { MatchSide, PlayerMatchPoints, TeamMatch } from '../services/match.type';
import type { PlayDayCard, PlayDayCardStats, PlayDayCardStatus } from '../utils/play-day-board';
import { getMatchNames, getTeamNameBySide } from '../utils/team-match';

// Live is the match in play; Submitted, sent with the team's scorecard, reads as done.
const STATUS_TEXT: Record<PlayDayCardStatus, string> = {
  SUBMITTED: 'text-success-text',
  ENTERED: 'text-muted-foreground',
  LIVE: 'text-primary-soft-foreground',
  UP_NEXT: 'text-muted-foreground',
  NOT_STARTED: 'text-muted-foreground',
};

interface PlayDayMatchCardProps {
  card: PlayDayCard;
  teamMatch: TeamMatch;
}

// "Pham Van Dung" → ["Pham Van", "Dung"], shown on two lines as on the artboard.
const splitName = (name: string): [string, string] => {
  const lastSpace = name.lastIndexOf(' ');

  return lastSpace < 0 ? [name, ''] : [name.slice(0, lastSpace), name.slice(lastSpace + 1)];
};

interface CardStatProps {
  icon: LucideIcon;
  count: number;
  // Read out instead of the bare number, and shown on hover.
  label: string;
}

const CardStat = ({ icon: Icon, count, label }: CardStatProps) => {
  return (
    <span className="inline-flex items-center gap-1" title={label}>
      <Icon className="size-3.75 text-muted-foreground" aria-hidden />
      <span className="sr-only">{label}</span>
      <span aria-hidden>{count}</span>
    </span>
  );
};

interface PlayerStatsProps {
  side: MatchSide;
  stats: PlayDayCardStats;
}

// Defensive shots, time-outs and LAG for the player who won the lag. Away reads right to left.
const PlayerStats = ({ side, stats }: PlayerStatsProps) => {
  const { t } = useTranslation();
  const defensiveShots = stats.defensiveShots[side];
  const timeouts = stats.timeouts[side];

  return (
    <span
      className={cn(
        'flex items-center gap-2.5 text-body-sm font-medium tabular-nums',
        side === 'AWAY' && 'flex-row-reverse',
      )}
    >
      <CardStat
        icon={Shield}
        count={defensiveShots}
        label={t('match.night.board.defShots', { count: defensiveShots })}
      />
      <CardStat
        icon={Hourglass}
        count={timeouts}
        label={t('match.night.board.timeouts', { count: timeouts })}
      />
      {stats.lagWinner === side && (
        <span className="inline-flex h-5.5 items-center rounded-md bg-primary-soft px-1.75 text-micro font-bold tracking-wide text-primary-soft-foreground">
          {t('match.night.board.lag')}
        </span>
      )}
    </span>
  );
};

interface PlayerSideProps {
  name: string;
  side: MatchSide;
  points: PlayerMatchPoints | null;
  stats: PlayDayCardStats | null;
}

const PlayerSide = ({ name, side, points, stats }: PlayerSideProps) => {
  const { t } = useTranslation();
  const [first, last] = splitName(name);
  const isAway = side === 'AWAY';
  const ownPoints = isAway ? points?.away_points : points?.home_points;
  const otherPoints = isAway ? points?.home_points : points?.away_points;
  const isWinner = ownPoints != null && otherPoints != null && ownPoints > otherPoints;

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-1.5',
        isAway ? 'items-end text-right' : 'items-start',
      )}
    >
      <span className="text-body-lg font-semibold">
        {first}
        <br />
        {last}
      </span>
      {ownPoints != null && (
        <span
          className={cn(
            'text-sm tabular-nums',
            isWinner ? 'font-bold text-primary-text' : 'font-medium text-muted-foreground',
          )}
        >
          {t('match.night.board.points', { count: ownPoints })}
        </span>
      )}
      {stats && <PlayerStats side={side} stats={stats} />}
    </div>
  );
};

interface CardShellProps {
  card: PlayDayCard;
  // The card's accessible name: the match, its players or put-up team, and its status.
  label: string;
  children: ReactNode;
}

// A link when the card has somewhere to go; otherwise a labelled group.
const CardShell = ({ card, label, children }: CardShellProps) => {
  const className = cn(
    'block overflow-hidden rounded-[0.875rem] border bg-card text-card-foreground',
    card.status === 'LIVE' ? 'border-primary ring-1 ring-primary' : 'border-border',
  );

  if (!card.path) {
    return (
      <div role="group" aria-label={label} className={className}>
        {children}
      </div>
    );
  }

  return (
    <Link
      to={card.path}
      aria-label={label}
      className={cn(
        className,
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      )}
    >
      {children}
    </Link>
  );
};

export const PlayDayMatchCard = ({ card, teamMatch }: PlayDayMatchCardProps) => {
  const { t } = useTranslation();
  const { order, status, playerMatch, points, stats, putUpSide } = card;
  const statusLabel = t(`match.night.board.status.${status}`);
  const putUpTeam = putUpSide ? getTeamNameBySide(teamMatch, putUpSide) : '';
  const names = playerMatch ? getMatchNames(teamMatch, playerMatch).players : null;

  let label = t('match.night.board.cardPutUp', { n: order, team: putUpTeam, status: statusLabel });
  if (names) {
    label = points
      ? t('match.night.board.cardResult', {
          n: order,
          home: names.HOME,
          away: names.AWAY,
          homePoints: points.home_points,
          awayPoints: points.away_points,
          status: statusLabel,
        })
      : t('match.night.board.cardPlayers', {
          n: order,
          home: names.HOME,
          away: names.AWAY,
          status: statusLabel,
        });
  }

  let putUpHint: string | null = null;
  if (status === 'UP_NEXT' && card.path) {
    putUpHint = t('match.night.board.upNextHint');
  } else if (order > 1) {
    putUpHint = t('match.night.board.afterMatch', { n: order - 1 });
  }

  return (
    <CardShell card={card} label={label}>
      {names ? (
        <div className="grid grid-cols-2 gap-3 px-3.5 pt-3.5 pb-3">
          <PlayerSide name={names.HOME} side="HOME" points={points} stats={stats} />
          <PlayerSide name={names.AWAY} side="AWAY" points={points} stats={stats} />
        </div>
      ) : (
        <div className="flex items-center gap-3 px-3.5 py-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-primary-soft text-primary-soft-foreground">
            <UserPlus aria-hidden className="size-5" />
          </span>
          <span className="flex grow flex-col leading-snug">
            <span className="font-semibold">
              {t('match.night.board.putsUpFirst', { team: putUpTeam })}
            </span>
            {putUpHint && <span className="text-body-sm text-muted-foreground">{putUpHint}</span>}
          </span>
          {card.path && <ChevronRight aria-hidden className="size-4.5 text-muted-foreground" />}
        </div>
      )}

      <div
        className={cn(
          'flex min-h-10.5 items-center justify-between gap-2 border-t border-border px-3.5 py-2 text-body-sm tabular-nums',
          status === 'LIVE' ? 'bg-primary-soft' : 'bg-muted',
        )}
      >
        <span className="font-semibold">
          {stats?.innings != null
            ? t('match.night.board.footerInnings', { n: order, count: stats.innings })
            : t('match.night.board.footerOrder', { n: order })}
        </span>
        <span className={cn('inline-flex items-center gap-1.5 font-semibold', STATUS_TEXT[status])}>
          {status === 'LIVE' && (
            <span
              aria-hidden
              className="size-2 rounded-full bg-primary motion-safe:animate-live-pulse"
            />
          )}
          {status === 'SUBMITTED' && <CloudUpload aria-hidden className="size-3.75" />}
          {status === 'ENTERED' && <CircleCheck aria-hidden className="size-3.75" />}
          {statusLabel}
        </span>
      </div>
    </CardShell>
  );
};
