import type { UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useQuery } from '@tanstack/react-query';

import { DivisionsAPI } from './division.api';
import type { DivisionOption } from './division.type';

export const DIVISION_KEYS = {
  OPTIONS: ['divisions', 'options'],
} as const;

export const divisionQueries = {
  options: () => {
    return queryOptions({
      queryKey: DIVISION_KEYS.OPTIONS,
      queryFn: () => {
        return DivisionsAPI.fetchDivisionOptions();
      },
    });
  },
};

export const useDivisionOptions = (): UseQueryResult<DivisionOption[]> => {
  return useQuery(divisionQueries.options());
};
