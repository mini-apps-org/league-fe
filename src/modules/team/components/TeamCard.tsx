import { Link } from 'react-router';

import type { Team } from '../services/team.type';
import { getTeamPath } from '../utils/team-paths';
import { CaptainBadge } from './CaptainBadge';

interface TeamCardProps {
  team: Team;
}

export const TeamCard = ({ team }: TeamCardProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="tabular text-xs text-muted-foreground">{team.team_code}</span>
      <Link to={getTeamPath(team.id)} className="truncate font-medium text-foreground">
        {team.name}
      </Link>
      <span>
        <CaptainBadge hasCaptain={team.captain_player_id !== null} />
      </span>
    </div>
  );
};
