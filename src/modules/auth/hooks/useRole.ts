import { ROLE } from '../constants/role.constant';
import { useMe } from '../services/auth.hook';
import type { Role } from '../services/auth.type';
import { rolesOf } from '../services/auth.type';

export const useRoles = (): Role[] => {
  const { data } = useMe();

  return rolesOf(data);
};

export const useIsSuperAdmin = (): boolean => {
  return useRoles().includes(ROLE.SUPER_ADMIN);
};
