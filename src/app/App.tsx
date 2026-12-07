import { RouterProvider } from 'react-router';

import { Toaster } from '@/components/ui/sonner';
import { router } from '@/pages/router';

import { AppProvider } from './providers/app.provider';

export const App = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster />
    </AppProvider>
  );
};
