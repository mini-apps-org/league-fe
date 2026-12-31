import { useContext } from 'react';

import { DesignSystemContext } from './design-system.context';
import type { DesignSystemValue } from './design-system.type';

export const useDesignSystem = (): DesignSystemValue => {
  const value = useContext(DesignSystemContext);

  if (!value) {
    throw new Error('useDesignSystem must be used inside <DesignSystemProvider>.');
  }

  return value;
};
