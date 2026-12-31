import type { ComponentType } from 'react';

import type { DesignSystemValue } from './design-system.type';
import { useDesignSystem } from './useDesignSystem';

interface DesignSystemProps {
  designSystem: DesignSystemValue;
}

/** Injects useDesignSystem() as a `designSystem` prop, for components that can't call the hook. */
export const withDesignSystem = <P extends DesignSystemProps>(
  Component: ComponentType<P>,
): ComponentType<Omit<P, 'designSystem'>> => {
  const WithDesignSystem = (props: Omit<P, 'designSystem'>) => {
    const designSystem = useDesignSystem();

    return <Component {...(props as P)} designSystem={designSystem} />;
  };

  WithDesignSystem.displayName = `withDesignSystem(${Component.displayName ?? Component.name})`;

  return WithDesignSystem;
};
