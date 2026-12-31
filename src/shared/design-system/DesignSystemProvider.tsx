import { ThemeProvider, useTheme } from 'next-themes';
import { type ReactNode, useMemo } from 'react';

import { DesignSystemContext } from './design-system.context';
import {
  type DesignSystemValue,
  type ResolvedMode,
  THEME_MODES,
  type ThemeMode,
} from './design-system.type';

interface DesignSystemProviderProps {
  children: ReactNode;
}

const isThemeMode = (value: string | undefined): value is ThemeMode => {
  return !!value && (THEME_MODES as readonly string[]).includes(value);
};

const isResolvedMode = (value: string | undefined): value is ResolvedMode => {
  return value === 'light' || value === 'dark';
};

const DesignSystemContextBridge = ({ children }: DesignSystemProviderProps) => {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const value = useMemo<DesignSystemValue>(() => {
    return {
      mode: isThemeMode(theme) ? theme : 'system',
      resolvedMode: isResolvedMode(resolvedTheme) ? resolvedTheme : undefined,
      setMode: setTheme,
    };
  }, [theme, resolvedTheme, setTheme]);

  return <DesignSystemContext value={value}>{children}</DesignSystemContext>;
};

/** The theme runtime: next-themes (class strategy, no-flash script, storage) behind one context. */
export const DesignSystemProvider = ({ children }: DesignSystemProviderProps) => {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <DesignSystemContextBridge>{children}</DesignSystemContextBridge>
    </ThemeProvider>
  );
};
