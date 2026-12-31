import { cn } from 'cn';

import { getInitials } from '@/shared/utils/format';

import type { RosterPlayer } from '../services/team.type';

interface PlayerAvatarProps {
  // A roster row, or any player: only a roster knows who is captain.
  player: Pick<RosterPlayer, 'full_name'> & Partial<Pick<RosterPlayer, 'is_captain'>>;
}

// Initials, filled primary for the captain.
export const PlayerAvatar = ({ player }: PlayerAvatarProps) => {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        player.is_captain === true
          ? 'bg-primary text-primary-foreground'
          : 'bg-primary-soft text-primary-soft-foreground',
      )}
    >
      {getInitials(player.full_name)}
    </span>
  );
};
