import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { SkillLevelSquare } from '@/components/league/SkillLevelSquare';
import type { PlayerListProps } from '@/components/players/PlayersTable';
import { PlayerTeamLinks } from '@/components/players/PlayerTeamLinks';
import { FeeBadge } from '@/components/teams/FeeBadge';
import { PlayerAvatar } from '@/components/teams/PlayerAvatar';
import { getPlayerPath } from '@/lib/player-paths';

// The phone layout of the Players list: one card per player, the name opens the profile.
export const PlayerCards = ({ players }: PlayerListProps) => {
  const { t } = useTranslation();

  return (
    <ul className="flex flex-col gap-2">
      {players.map((player) => (
        <li
          key={player.id}
          className="flex items-start gap-3 rounded-card border border-line bg-card p-3"
        >
          <PlayerAvatar player={player} />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Link to={getPlayerPath(player.id)} className="font-medium">
              {player.full_name}
            </Link>
            <span className="tabular text-xs text-muted-foreground">
              {player.member_id === '' ? t('players.list.noMemberId') : player.member_id}
            </span>
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <SkillLevelSquare skillLevel={player.skill_level} />
              <FeeBadge isPaid={player.is_paid} />
            </span>
            <PlayerTeamLinks teams={player.active_teams} />
          </div>
        </li>
      ))}
    </ul>
  );
};
