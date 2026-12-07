import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { LeagueAPI } from '@/modules/match';
import { ROUTES } from '@/shared/constants';
import type { ApiRequestError } from '@/shared/utils/errors';

import { isLookupableMemberId } from '../utils/member-id';
import { AuthAPI } from './auth.api';
import type { MemberPreview } from './auth.type';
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

export const memberQueries = {
  // retry:false because "no such member" is an answer, not a flake.
  preview: (memberId: string) => {
    return queryOptions({
      queryKey: ['members', 'preview', memberId],
      queryFn: () => {
        return LeagueAPI.fetchMemberPreview(memberId);
      },
      enabled: isLookupableMemberId(memberId),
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

export const useMemberPreview = (memberId: string): UseQueryResult<MemberPreview> => {
  return useQuery(memberQueries.preview(memberId));
};

export const useLinkMember = (): UseMutationResult<void, ApiRequestError, string> => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiRequestError, string>({
    mutationFn: (memberId) => {
      return LeagueAPI.linkMember(memberId);
    },
    // Awaited, so it finishes before the caller's onSuccess. The gate reads playerId from
    // the cached `me`; navigating on a stale cache would bounce the user back here.
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authQueries.me().queryKey });
    },
  });
};
