import { createContext } from 'react';

import type { DesignSystemValue } from './design-system.type';

export const DesignSystemContext = createContext<DesignSystemValue | undefined>(undefined);
