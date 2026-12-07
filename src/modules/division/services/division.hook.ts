import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiRequestError } from '@/shared/utils/errors';

import { DivisionsAPI } from './division.api';
import type {
  CreateDivisionInput,
  Division,
  DivisionListParams,
  DivisionOption,
  UpdateDivisionInput,
} from './division.type';

// Prefixes for invalidation: a division write refreshes everything under ALL.
export const DIVISION_KEYS = {
  ALL: ['divisions'],
  OPTIONS: ['divisions', 'options'],
  LISTS: ['divisions', 'list'],
  DETAILS: ['divisions', 'detail'],
} as const;

export const divisionQueries = {
  options: () => {
    return queryOptions({
      queryKey: DIVISION_KEYS.OPTIONS,
      queryFn: () => {
        return DivisionsAPI.fetchDivisions();
      },
    });
  },

  list: (params: DivisionListParams) => {
    return queryOptions({
      queryKey: [...DIVISION_KEYS.LISTS, params],
      queryFn: () => {
        return DivisionsAPI.fetchDivisions(params);
      },
    });
  },

  detail: (divisionId: string) => {
    return queryOptions({
      queryKey: [...DIVISION_KEYS.DETAILS, divisionId],
      queryFn: () => {
        return DivisionsAPI.fetchDivision(divisionId);
      },
    });
  },
};

export const useDivisionOptions = (): UseQueryResult<DivisionOption[]> => {
  return useQuery(divisionQueries.options());
};

export const useDivisions = (params: DivisionListParams): UseQueryResult<Division[]> => {
  return useQuery(divisionQueries.list(params));
};

export const useDivision = (divisionId: string): UseQueryResult<Division> => {
  return useQuery(divisionQueries.detail(divisionId));
};

export interface UpdateDivisionVariables {
  divisionId: string;
  input: UpdateDivisionInput;
}

// The list, the week strip and every division picker read the same divisions, so a write
// refreshes them all.
export const useCreateDivision = (): UseMutationResult<
  Division,
  ApiRequestError,
  CreateDivisionInput
> => {
  const queryClient = useQueryClient();

  return useMutation<Division, ApiRequestError, CreateDivisionInput>({
    mutationFn: (input) => {
      return DivisionsAPI.createDivision(input);
    },
    onSuccess: async (division) => {
      queryClient.setQueryData(divisionQueries.detail(division.id).queryKey, division);
      await invalidateKeys(queryClient, [DIVISION_KEYS.LISTS, DIVISION_KEYS.OPTIONS]);
    },
  });
};

export const useUpdateDivision = (): UseMutationResult<
  Division,
  ApiRequestError,
  UpdateDivisionVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<Division, ApiRequestError, UpdateDivisionVariables>({
    mutationFn: ({ divisionId, input }) => {
      return DivisionsAPI.updateDivision(divisionId, input);
    },
    onSuccess: async (division) => {
      queryClient.setQueryData(divisionQueries.detail(division.id).queryKey, division);
      await invalidateKeys(queryClient, [DIVISION_KEYS.LISTS, DIVISION_KEYS.OPTIONS]);
    },
  });
};

export const useDeleteDivision = (): UseMutationResult<void, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiRequestError, string>({
    mutationFn: (divisionId) => {
      return DivisionsAPI.deleteDivision(divisionId);
    },
    onSuccess: async (_, divisionId) => {
      queryClient.removeQueries({ queryKey: divisionQueries.detail(divisionId).queryKey });
      await invalidateKeys(queryClient, [DIVISION_KEYS.LISTS, DIVISION_KEYS.OPTIONS]);
    },
  });
};
