import { BaseAPI } from '@/shared/services/api.base';
import { API_BASE } from '@/shared/services/api.constant';
import type { ApiEnvelope } from '@/shared/types/api';

import { AUTH_ENDPOINTS } from './auth.endpoint';
import type { MemberPreview, MeResponse } from './auth.type';

class BaseAuthAPI extends BaseAPI {
  // A full-page navigation, never an XHR: axios cannot follow Google's 302, and the user
  // must see accounts.google.com in the address bar.
  getGoogleSignInURL(): string {
    return new URL(AUTH_ENDPOINTS.AUTH_GOOGLE_LOGIN, API_BASE).toString();
  }

  // The session check: `sid` is HttpOnly, so never infer auth from document.cookie.
  async fetchMe(): Promise<MeResponse> {
    const { data } = await this.get<ApiEnvelope<MeResponse>>(AUTH_ENDPOINTS.ME);

    return data;
  }

  // 204, no body to unwrap.
  async logout(): Promise<void> {
    await this.post<void>(AUTH_ENDPOINTS.AUTH_LOGOUT);
  }

  // Read-only, shown before any write, so a mistyped digit cannot claim someone's record.
  async fetchMemberPreview(memberId: string): Promise<MemberPreview> {
    const { data } = await this.get<ApiEnvelope<MemberPreview>>(AUTH_ENDPOINTS.MEMBERS_PREVIEW, {
      member_id: memberId,
    });

    return data;
  }

  async linkMember(memberId: string): Promise<void> {
    await this.post<void>(AUTH_ENDPOINTS.ME_LINK, { memberId });
  }
}

export const AuthAPI = new BaseAuthAPI();
