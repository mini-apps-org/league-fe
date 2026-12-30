import { cn } from 'cn';
import { useTranslation } from 'react-i18next';

import type { LucideIcon } from '@/components/icons';
import { ArrowLeftRight, Clock, Shield } from '@/components/icons';

import type { MatchSide } from '../services/match.type';
import type { MatchSetup, MatchState, PerSide } from '../utils/compute-match';
import type { PlayerBadge } from '../utils/player-badges';
import { getPlayerBadges } from '../utils/player-badges';

const MATCH_SIDES: MatchSide[] = ['HOME', 'AWAY'];

const BADGE_STYLE: Record<PlayerBadge, string> = {
  LAG: 'bg-primary-soft text-primary',
  BREAK: 'bg-card text-muted-foreground',
  HILL: 'bg-highlight-soft text-highlight-foreground',
  WINNER: 'bg-primary text-primary-foreground',
};

// On the shooter's filled card every secondary line turns white; elsewhere it is muted.
const getSubtleText = (isShooter: boolean): string => {
  return isShooter ? 'text-primary-foreground' : 'text-muted-foreground';
};

interface PlayerStatProps {
  icon: LucideIcon;
  count: number;
  // Read out instead of the bare number, and shown on hover.
  label: string;
}

const PlayerStat = ({ icon: Icon, count, label }: PlayerStatProps) => {
  return (
    <span className="inline-flex items-center gap-1" title={label}>
      <Icon className="size-3.5" aria-hidden />
      <span className="sr-only">{label}</span>
      <span aria-hidden>{count}</span>
    </span>
  );
};

interface PlayerBadgeChipProps {
  badge: PlayerBadge;
  isShooter: boolean;
}

const PlayerBadgeChip = ({ badge, isShooter }: PlayerBadgeChipProps) => {
  const { t } = useTranslation();

  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-bold tracking-wide transition-colors duration-300 motion-reduce:transition-none',
        isShooter ? 'bg-primary-foreground/20 text-primary-foreground' : BADGE_STYLE[badge],
      )}
    >
      {t(`liveScoring.badge.${badge}`)}
    </span>
  );
};

interface PlayerCardProps {
  side: MatchSide;
  state: MatchState;
  setup: MatchSetup;
  name: string;
  isShooter: boolean;
}

// One player: name, skill level, games of their race, defensive shots and time-outs left,
// then their badges. Away is mirrored to the right.
const PlayerCard = ({ side, state, setup, name, isShooter }: PlayerCardProps) => {
  const { t } = useTranslation();
  const isAway = side === 'AWAY';
  const subtleText = getSubtleText(isShooter);

  return (
    <section
      aria-label={t('liveScoring.playerCard', { name })}
      aria-current={isShooter ? 'true' : undefined}
      // No ground of its own: the shooter's fill is the sliding panel behind the cards. The
      // text colours fade with it, on every descendant that sets its own.
      className={cn(
        'relative flex min-h-34 flex-col gap-1 px-4 py-3',
        'transition-colors duration-300 ease-out **:transition-colors **:duration-300 **:ease-out',
        'motion-reduce:transition-none motion-reduce:**:transition-none',
        isShooter && 'text-primary-foreground',
        isAway && 'items-end border-l border-line text-right',
      )}
    >
      <span className="text-[17px] leading-tight font-semibold">{name}</span>
      <span className={cn('tabular text-xs', subtleText)}>
        {t('liveScoring.skillLevel', { sl: setup.skillLevels[side] })}
      </span>
      <span className="tabular text-[22px] leading-tight font-bold">
        {state.games[side]}
        <span className={cn('text-[13px] font-medium', subtleText)}>
          {t('liveScoring.ofRaceGames', { race: setup.races[side] })}
        </span>
      </span>
      <span className={cn('tabular flex gap-3 text-[13px]', subtleText)}>
        <PlayerStat
          icon={ArrowLeftRight}
          count={state.playerInnings[side]}
          label={t('liveScoring.inningsInMatch', { count: state.playerInnings[side] })}
        />
        <PlayerStat
          icon={Shield}
          count={state.defensiveShots[side]}
          label={t('liveScoring.defShotsInMatch', { count: state.defensiveShots[side] })}
        />
        <PlayerStat
          icon={Clock}
          count={state.timeoutsLeft[side]}
          label={t('liveScoring.timeoutsLeft', { count: state.timeoutsLeft[side] })}
        />
      </span>
      <span className={cn('flex min-h-5 flex-wrap gap-1.5', isAway && 'justify-end')}>
        {getPlayerBadges(state, setup, side).map((badge) => (
          <PlayerBadgeChip key={badge} badge={badge} isShooter={isShooter} />
        ))}
      </span>
    </section>
  );
};

interface ShooterFillProps {
  // The card it sits behind. It keeps that place while hidden.
  side: MatchSide;
  isVisible: boolean;
}

// The blue fill behind the shooter's card. It slides to the other card on a turn-over and
// fades out between racks.
const ShooterFill = ({ side, isVisible }: ShooterFillProps) => {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-primary',
        'transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none',
        side === 'AWAY' && 'translate-x-full',
        !isVisible && 'opacity-0',
      )}
    />
  );
};

type TeamInfos = {
  players: PerSide<string>;
  teams: PerSide<string>;
};

interface ScorePlayerCardsProps {
  state: MatchState;
  setup: MatchSetup;
  teamInfos: TeamInfos;
  // The night's team points so far, as the scoreboard counts them.
  teamPoints: PerSide<number>;
}

interface ScoreTeamInformationProps {
  teams: PerSide<string>;
  teamPoints: PerSide<number>;
}

// The two team names over their player's card, the night's team points between them. A long
// name is cut short; hover shows it whole.
export const ScoreTeamInformation = ({ teams, teamPoints }: ScoreTeamInformationProps) => {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 pb-1">
      <span className="truncate text-sm font-semibold" title={teams.HOME}>
        {teams.HOME}
      </span>
      <span className="tabular text-2xl">
        {teamPoints.HOME} : {teamPoints.AWAY}
      </span>
      <span className="truncate text-right text-sm font-semibold" title={teams.AWAY}>
        {teams.AWAY}
      </span>
    </div>
  );
};

// Both players side by side. The shooter's card is the filled one while a rack is live.
export const ScorePlayerCards = ({
  state,
  setup,
  teamInfos,
  teamPoints,
}: ScorePlayerCardsProps) => {
  // The one place that decides who is shooting, so the fill and the white text agree.
  const shooterSide: MatchSide | null = state.phase === 'LIVE' ? state.shooter : null;
  const { teams, players } = teamInfos;

  return (
    <div>
      <ScoreTeamInformation teams={teams} teamPoints={teamPoints} />
      <div className="relative grid grid-cols-2 overflow-hidden rounded-card border border-line bg-card">
        <ShooterFill side={state.shooter} isVisible={!!shooterSide} />
        {MATCH_SIDES.map((side) => (
          <PlayerCard
            key={side}
            side={side}
            state={state}
            setup={setup}
            name={players[side]}
            isShooter={shooterSide === side}
          />
        ))}
      </div>
    </div>
  );
};
