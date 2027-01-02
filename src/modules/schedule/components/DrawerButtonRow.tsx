import type { ReactNode } from 'react';

interface DrawerButtonRowProps {
  children: ReactNode;
}

// Cancel and the main action share one row on a phone, where the drawer's footer stacks them.
export const DrawerButtonRow = ({ children }: DrawerButtonRowProps) => {
  return <div className="grid grid-cols-2 gap-2 md:contents">{children}</div>;
};
