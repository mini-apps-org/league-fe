import { useTranslation } from 'react-i18next';

import { LookupSelect, type LookupSelectProps } from '@/shared/components/LookupSelect';

import { useVenueOptions } from '../services/team.hook';
import { getVenueGroups } from '../utils/lookup-groups';

export const VenueSelect = (props: LookupSelectProps) => {
  const { t } = useTranslation();
  const venuesQuery = useVenueOptions();

  return (
    <LookupSelect
      {...props}
      groups={getVenueGroups(venuesQuery.data ?? [])}
      status={venuesQuery.status}
      placeholder={t('teams.lookup.venuePlaceholder')}
      emptyLabel={t('teams.lookup.noVenues')}
    />
  );
};
