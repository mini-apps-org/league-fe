import type { Role } from '../services/auth.type';

export const ROLE = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  CAPTAIN: 'CAPTAIN',
  PLAYER: 'PLAYER',
} as const satisfies Record<Role, Role>;
