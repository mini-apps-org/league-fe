import { useTranslation } from 'react-i18next';

import { Plus, Shield } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { TeamsList } from '@/modules/team';

import type { Division } from '../services/division.type';

interface DivisionTeamsProps {
  division: Division;
  onCreateTeam?: () => void;
}

export const DivisionTeams = ({ division, onCreateTeam }: DivisionTeamsProps) => {
  const { t } = useTranslation();

  const getTeamCount = (): string => {
    if (division.max_teams === null) {
      return t('divisions.detail.teams.count', { count: division.team_count });
    }

    return t('divisions.detail.teams.slotsFilled', {
      count: division.team_count,
      max: division.max_teams,
    });
  };

  return (
    <section className="flex flex-col gap-4" aria-labelledby="division-teams-title">
      <div className="flex flex-col gap-1">
        <h2 id="division-teams-title" className="text-lg font-semibold">
          {t('divisions.detail.teams.title')}
        </h2>
        <p className="text-sm text-muted-foreground">{getTeamCount()}</p>
      </div>
      <TeamsList
        fixedDivisionId={division.id}
        empty={{
          icon: Shield,
          title: t('divisions.detail.teams.emptyTitle'),
          body: t('divisions.detail.teams.emptyBody', { name: division.name }),
          action:
            onCreateTeam === undefined ? undefined : (
              <Button onClick={onCreateTeam}>
                <Plus aria-hidden />
                {t('teams.create.open')}
              </Button>
            ),
        }}
      />
    </section>
  );
};
