export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
  playerId?: string | null;
}

export const rolesOf = (me: MeResponse | undefined): Role[] => {
  return me?.roles ?? [];
};

export const permissionsOf = (me: MeResponse | undefined): Permission[] => {
  return me?.permissions ?? [];
};

export const needsMemberLink = (user: User | undefined): boolean => {
  return user !== undefined && user.playerId === null;
};

export interface MeResponse {
  user: User;
  roles: Role[];
  permissions: Permission[];
}

// Uppercase to match league-be's UserRole constants, so no translation step is needed.
export type Role = 'SUPER_ADMIN' | 'CAPTAIN' | 'PLAYER';

// String alias for now. Tighten to a literal union when openapi-typescript generates types.
export type Permission = string;

// What the server is willing to reveal about a member before it is claimed.
//
// `displayName` rather than `fullName` on purpose: an 8-digit id is guessable and the seeded
// ids are sequential, so how much of a real person's name this exposes is a privacy decision
// that belongs to the server. The UI renders whatever it is handed, so narrowing it later
// changes no frontend code.
export interface MemberPreview {
  playerId: string;
  displayName: string;
  skillLevel: number;
  teamId: string | null;
  teamNumber: string | null;
  teamName: string | null;
  isCaptain: boolean;
  // Claimed by somebody. Combined with linkedToMe it decides whether that is an error or
  // simply where this account already is.
  alreadyLinked: boolean;
  linkedToMe: boolean;
}
