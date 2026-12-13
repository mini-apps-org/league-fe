import { useTranslation } from 'react-i18next';

import { useDataTable } from '@/shared/components/data-table';

import { DivisionSelect } from './DivisionSelect';
import { IdFilterInput } from './IdFilterInput';
import { VenueSelect } from './VenueSelect';

interface TeamFilterSelectsProps {
  hasDivisionFilter: boolean;
}

// Each select falls back to a raw ID input when its list can't load or lacks the URL's value.
export const TeamFilterSelects = ({ hasDivisionFilter }: TeamFilterSelectsProps) => {
  const { t } = useTranslation();
  const { state } = useDataTable();
  const divisionId = state.params.filters.division_id ?? '';
  const venueId = state.params.filters.venue_id ?? '';

  const setDivision = (value: string): void => {
    state.setFilters({ division_id: value });
  };

  const setVenue = (value: string): void => {
    state.setFilters({ venue_id: value });
  };

  return (
    <>
      {hasDivisionFilter && (
        <DivisionSelect
          value={divisionId}
          noneLabel={t('teams.lookup.allDivisions')}
          ariaLabel={t('teams.lookup.division')}
          fallback={
            <IdFilterInput
              label={t('teams.filters.divisionId')}
              initialValue={divisionId}
              disabled={false}
              onApply={setDivision}
            />
          }
          onValueChange={setDivision}
        />
      )}
      <VenueSelect
        value={venueId}
        noneLabel={t('teams.lookup.allVenues')}
        ariaLabel={t('teams.lookup.venue')}
        fallback={
          <IdFilterInput
            label={t('teams.filters.venueId')}
            initialValue={venueId}
            disabled={false}
            onApply={setVenue}
          />
        }
        onValueChange={setVenue}
      />
    </>
  );
};
