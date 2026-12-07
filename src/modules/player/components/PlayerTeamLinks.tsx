import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { getTeamPath } from '@/modules/team';

import type { PlayerTeam } from '../services/player.type';

interface PlayerTeamLinksProps {
  // Null or missing for a free agent.
  teams?: PlayerTeam[] | null;
}

// Each active team as its code, opening that team on this division's roster.
export const PlayerTeamLinks = ({ teams }: PlayerTeamLinksProps) => {
  const { t } = useTranslation();

  if (!teams || teams.length === 0) {
    return <span className="text-sm text-muted-foreground">{t('players.list.freeAgent')}</span>;
  }

  return (
    <span className="flex flex-wrap gap-1">
      {teams.map((team) => (
        <Badge key={`${team.division_id}-${team.team_id}`} variant="outline" asChild>
          <Link to={getTeamPath(team.team_id)} title={team.team_name}>
            {team.team_code}
          </Link>
        </Badge>
      ))}
    </span>
  );
};
