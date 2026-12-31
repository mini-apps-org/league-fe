import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/shared/utils/format';

import type { User } from '../services/auth.type';

interface UserAvatarProps {
  user: User | undefined;
  className?: string;
}

export const UserAvatar = ({ user, className }: UserAvatarProps) => {
  return (
    <Avatar className={className}>
      <AvatarImage src={user?.avatarUrl || undefined} alt="" />
      <AvatarFallback className="bg-muted text-body-sm font-semibold text-foreground">
        {getInitials(user?.name)}
      </AvatarFallback>
    </Avatar>
  );
};
