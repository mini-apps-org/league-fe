import { useTranslation } from 'react-i18next';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTeams } from '@/hooks/useTeams';
import type { Team } from '@/types/teams';

// league-be's largest page: a division never holds more teams than this.
const MAX_TEAMS_PER_DIVISION = 200;

interface DivisionTeamSelectProps {
  id: string;
  divisionId: string;
  value: string;
  onTeamChange: (team: Team | null) => void;
}

// Mounted once a division is chosen, so the teams query never runs for all divisions.
export const DivisionTeamSelect = ({
  id,
  divisionId,
  value,
  onTeamChange,
}: DivisionTeamSelectProps) => {
  const { t } = useTranslation();
  const teamsQuery = useTeams({
    division_id: divisionId,
    sort: 'team_code',
    limit: MAX_TEAMS_PER_DIVISION,
  });
  const teams = teamsQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const isEmpty = teamsQuery.isSuccess && teams.length === 0;

  const getPlaceholder = (): string => {
    if (isEmpty) {
      return t('players.addToTeam.noTeams');
    }

    return teamsQuery.isPending ? t('common.loading') : t('players.addToTeam.teamPlaceholder');
  };

  return (
    <Select
      value={value}
      disabled={!teamsQuery.isSuccess || isEmpty}
      onValueChange={(teamId) => {
        onTeamChange(teams.find((team) => team.id === teamId) ?? null);
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={getPlaceholder()} />
      </SelectTrigger>
      <SelectContent>
        {teams.map((team) => (
          <SelectItem key={team.id} value={team.id}>
            {`${team.team_code} · ${team.name}`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
