import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { getTeamPath } from '@/modules/team';
import { formatDate } from '@/shared/utils/format';

import type { PlayerActiveTeam, PlayerStint, PlayerTeam } from '../services/player.type';

interface PlayerTeamsSectionProps {
  activeTeams: PlayerActiveTeam[];
  pastStints: PlayerStint[];
}

interface TeamHeadingProps {
  team: PlayerTeam;
}

const TeamHeading = ({ team }: TeamHeadingProps) => {
  return (
    <span className="flex flex-col">
      <Link
        to={getTeamPath(team.team_id)}
        className="font-medium underline-offset-4 hover:underline"
      >
        {team.team_name}
      </Link>
      <span className="tabular text-xs text-muted-foreground">
        {`${team.team_code} · ${team.division_name}`}
      </span>
    </span>
  );
};

// This season's teams with the player's stats in each, then closed roster places.
export const PlayerTeamsSection = ({
  activeTeams = [],
  pastStints = [],
}: PlayerTeamsSectionProps) => {
  const { t } = useTranslation();

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="flex flex-col gap-3" aria-labelledby="player-active-teams">
        <h3 id="player-active-teams" className="text-lg font-semibold">
          {t('players.detail.activeTeams')}
        </h3>
        {activeTeams.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('players.detail.noActiveTeams')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {activeTeams.map((team) => (
              <li
                key={`${team.division_id}-${team.team_id}`}
                className="flex flex-col gap-2 rounded-card border border-line bg-card p-3"
              >
                <span className="flex items-start justify-between gap-2">
                  <TeamHeading team={team} />
                  {team.is_captain && (
                    <Badge variant="secondary">{t('players.detail.captain')}</Badge>
                  )}
                </span>
                <span className="tabular text-sm">
                  {t('players.detail.teamStats', {
                    played: team.matches_played,
                    won: team.matches_won,
                    points: team.total_points,
                  })}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t('players.detail.joined', { date: formatDate(team.joined_at) })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-3" aria-labelledby="player-past-stints">
        <h3 id="player-past-stints" className="text-lg font-semibold">
          {t('players.detail.pastStints')}
        </h3>
        {pastStints.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('players.detail.noPastStints')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {pastStints.map((stint) => (
              <li
                key={`${stint.division_id}-${stint.team_id}-${stint.joined_at}`}
                className="flex flex-col gap-1 rounded-card border border-line bg-card p-3"
              >
                <TeamHeading team={stint} />
                <span className="text-xs text-muted-foreground">
                  {t('players.detail.stint', {
                    from: formatDate(stint.joined_at),
                    to: formatDate(stint.left_at),
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
