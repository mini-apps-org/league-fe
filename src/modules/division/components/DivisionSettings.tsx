import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useDivisionLabels } from '../hooks/useDivisionLabels';
import type { Division } from '../services/division.type';
import { DivisionTeamsFill } from './DivisionTeamsFill';

interface SettingProps {
  label: string;
  children: ReactNode;
}

const Setting = ({ label, children }: SettingProps) => {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-card border border-border bg-card p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="tabular text-sm font-medium">{children}</dd>
    </div>
  );
};

interface DivisionSettingsProps {
  division: Division;
}

// The division's settings at a glance: four cells in a row, a 2×2 grid on phones.
export const DivisionSettings = ({ division }: DivisionSettingsProps) => {
  const { t } = useTranslation();
  const { getFormatLabel, getNightLabel } = useDivisionLabels();
  const night = getNightLabel(division.play_day);

  return (
    <dl
      aria-label={t('divisions.detail.settings.title')}
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <Setting label={t('divisions.detail.settings.format')}>
        {getFormatLabel(division.format)}
      </Setting>
      <Setting label={t('divisions.detail.settings.night')}>
        {division.start_time === null
          ? night
          : t('divisions.detail.settings.nightAndTime', { night, time: division.start_time })}
      </Setting>
      <Setting label={t('divisions.detail.settings.teams')}>
        <DivisionTeamsFill division={division} />
      </Setting>
      <Setting label={t('divisions.detail.settings.rosterRules')}>
        {t('divisions.list.rosterRules', {
          min: division.roster_min_players,
          max: division.roster_max_players,
          cap: division.skill_level_cap,
        })}
      </Setting>
    </dl>
  );
};
