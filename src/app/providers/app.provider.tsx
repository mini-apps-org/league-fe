import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { queryClient } from '@/shared/configs/query-client';
import { DesignSystemProvider } from '@/shared/design-system';

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider = ({ children }: AppProviderProps) => {
  return (
    <DesignSystemProvider>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </DesignSystemProvider>
  );
};
