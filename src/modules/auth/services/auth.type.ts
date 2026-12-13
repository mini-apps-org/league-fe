export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
}

export const rolesOf = (me: MeResponse | undefined): Role[] => {
  return me?.roles ?? [];
};

export const permissionsOf = (me: MeResponse | undefined): Permission[] => {
  return me?.permissions ?? [];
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
