import { useSyncExternalStore } from 'react';

// The theme lands as a class on <html>; watch it so a swatch re-reads its value after the
// class (not just React's theme state) has changed.
const subscribeToThemeClass = (onChange: () => void): (() => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  return () => {
    observer.disconnect();
  };
};

/** The computed value of a CSS custom property on <html>, e.g. `--primary` → `#2563eb`. */
export const useCssVariable = (name: string): string => {
  return useSyncExternalStore(subscribeToThemeClass, () => {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  });
};
