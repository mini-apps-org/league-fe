import { useTranslation } from 'react-i18next';

import { useDivisionOptions } from '@/modules/division';
import { LookupSelect, type LookupSelectProps } from '@/shared/components/LookupSelect';

import { getDivisionGroups } from '../utils/lookup-groups';

// Every division, grouped under its session.
export const DivisionSelect = (props: LookupSelectProps) => {
  const { t } = useTranslation();
  const divisionsQuery = useDivisionOptions();

  return (
    <LookupSelect
      {...props}
      groups={getDivisionGroups(divisionsQuery.data ?? [])}
      status={divisionsQuery.status}
      placeholder={t('teams.lookup.divisionPlaceholder')}
      emptyLabel={t('teams.lookup.noDivisions')}
    />
  );
};
