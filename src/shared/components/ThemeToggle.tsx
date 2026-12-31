import { useTranslation } from 'react-i18next';

import { Monitor, Moon, Sun } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { THEME_MODES, type ThemeMode, useDesignSystem } from '@/shared/design-system';

const ICON = { system: Monitor, light: Sun, dark: Moon } as const;

const getNextMode = (current: ThemeMode): ThemeMode => {
  return THEME_MODES[(THEME_MODES.indexOf(current) + 1) % THEME_MODES.length] ?? 'system';
};

export const ThemeToggle = () => {
  const { t } = useTranslation();
  const { mode, setMode } = useDesignSystem();

  const Icon = ICON[mode];

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      className="size-touch"
      aria-label={`${t('common.theme.toggle')}: ${t(`common.theme.${mode}`)}`}
      onClick={() => {
        setMode(getNextMode(mode));
      }}
    >
      <Icon className="size-5" aria-hidden />
    </Button>
  );
};
