import type { MouseEvent } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, input, label, [role="checkbox"], [role="menuitem"]';

export const isRowShortcutClick = (event: MouseEvent<HTMLElement>): boolean => {
  if (!(event.target instanceof Element)) {
    return false;
  }

  const control = event.target.closest(INTERACTIVE_SELECTOR);

  return control === null || !event.currentTarget.contains(control);
};

export const HIDE_BELOW_CLASS = {
  lg: 'max-lg:hidden',
  xl: 'max-xl:hidden',
} as const;
