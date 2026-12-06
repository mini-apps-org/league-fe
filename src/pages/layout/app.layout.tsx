import { Outlet } from 'react-router';

import { SidebarProvider } from '@/components/ui/sidebar';
import { RoleGate } from '@/modules/auth';
import { ROLE } from '@/modules/auth';
import { AppHeader } from '@/shared/components/AppHeader';
import { AppSidebar } from '@/shared/components/AppSidebar';

export const AppLayout = () => {
  return (
    <SidebarProvider className="min-h-dvh bg-background">
      <RoleGate allowed={[ROLE.SUPER_ADMIN]}>
        <AppSidebar />
      </RoleGate>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="mx-auto w-full max-w-280 min-w-0 px-4 pt-5 pb-[max(3rem,env(safe-area-inset-bottom))] lg:px-6 lg:pt-8 lg:pb-16">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
};
