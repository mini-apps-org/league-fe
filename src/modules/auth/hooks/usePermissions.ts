import { useMe } from '../services/auth.hook';
import type { Permission } from '../services/auth.type';
import { permissionsOf } from '../services/auth.type';

export const useHasPermission = (required: Permission): boolean => {
  const { data } = useMe();
  const permissions = permissionsOf(data);

  return permissions.includes(required);
};
