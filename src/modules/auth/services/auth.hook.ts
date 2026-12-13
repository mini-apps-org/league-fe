import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/shared/constants';
import type { ApiRequestError } from '@/shared/utils/errors';

import { AuthAPI } from './auth.api';
import type { MeResponse } from './auth.type';

export const authQueries = {
  // The session check: `sid` is HttpOnly, so the SPA has to ask. retry:false because a 401
  // here is an answer, not a flake.
  me: () => {
    return queryOptions({
      queryKey: ['auth', 'me'],
      queryFn: () => {
        return AuthAPI.fetchMe();
      },
      retry: false,
    });
  },
};

export const useMe = (): UseQueryResult<MeResponse> => {
  return useQuery(authQueries.me());
};

// ApiRequestError, not Error: the axios interceptor normalises every failure before this.
export const useLogout = (): UseMutationResult<void, ApiRequestError, void> => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<void, ApiRequestError, void>({
    mutationFn: () => {
      return AuthAPI.logout();
    },
    // onSettled, not onSuccess: the cookies are gone either way, and a cached `me` would
    // show a signed-in header to a signed-out user.
    onSettled: async () => {
      queryClient.clear();
      await navigate(ROUTES.LOGIN, { replace: true });
    },
  });
};
