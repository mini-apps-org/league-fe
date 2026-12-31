export const THEME_MODES = ['system', 'light', 'dark'] as const;

export type ThemeMode = (typeof THEME_MODES)[number];

/** The theme actually painted. `undefined` until next-themes has read the stored choice. */
export type ResolvedMode = 'light' | 'dark';

export interface DesignSystemValue {
  mode: ThemeMode;
  resolvedMode: ResolvedMode | undefined;
  setMode: (mode: ThemeMode) => void;
}

/** Type roles of README_DESIGN_SYSTEM.md §6.3; each is a `text-<role>` utility. */
export const TYPE_ROLES = [
  'display',
  'title-lg',
  'title',
  'title-sm',
  'heading',
  'body-lg',
  'body',
  'body-sm',
  'caption',
  'micro',
] as const;

export type TypeRole = (typeof TYPE_ROLES)[number];

/** Colour roles of README_DESIGN_SYSTEM.md §4.2; each has the eight tokens of a role. */
export const COLOR_ROLES = [
  'primary',
  'highlight',
  'success',
  'warning',
  'destructive',
  'info',
] as const;

export type ColorRole = (typeof COLOR_ROLES)[number];

/** Neutral semantic tokens of README_DESIGN_SYSTEM.md §4.1. */
export const NEUTRAL_COLORS = [
  'background',
  'card',
  'popover',
  'sidebar',
  'muted',
  'secondary',
  'accent',
  'border',
  'input',
  'muted-foreground',
  'foreground',
  'scrim',
] as const;

export type SemanticColor =
  | (typeof NEUTRAL_COLORS)[number]
  | ColorRole
  | `${ColorRole}-${'hover' | 'foreground' | 'soft' | 'soft-hover' | 'soft-foreground' | 'border' | 'text'}`
  | 'ring';
