import {
  CalendarDays,
  CalendarRange,
  Layers,
  type LucideIcon,
  ScrollText,
  Shield,
  Trophy,
  Users,
  Wallet,
} from '@/components/icons';

import { ROUTES } from './routes.constant';

export interface NavItem {
  to: string;
  labelKey:
    | 'nav.schedule'
    | 'nav.standings'
    | 'nav.players'
    | 'nav.sessions'
    | 'nav.teams'
    | 'nav.divisions'
    | 'nav.fees'
    | 'nav.audit';
  icon: LucideIcon;
  end?: boolean;
  countKey?: 'sessions';
}

export interface NavSection {
  labelKey: 'nav.league' | 'nav.adminConsole';
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    labelKey: 'nav.league',
    items: [
      { to: ROUTES.HOME, labelKey: 'nav.schedule', icon: CalendarDays, end: true },
      { to: ROUTES.STANDINGS, labelKey: 'nav.standings', icon: Trophy },
    ],
  },
  {
    labelKey: 'nav.adminConsole',
    items: [
      { to: ROUTES.ADMIN_PLAYERS, labelKey: 'nav.players', icon: Users },
      {
        to: ROUTES.ADMIN_SESSIONS,
        labelKey: 'nav.sessions',
        icon: CalendarRange,
        countKey: 'sessions',
      },
      { to: ROUTES.ADMIN_TEAMS, labelKey: 'nav.teams', icon: Shield },
      { to: ROUTES.ADMIN_DIVISIONS, labelKey: 'nav.divisions', icon: Layers },
      { to: ROUTES.ADMIN_FEES, labelKey: 'nav.fees', icon: Wallet },
      { to: ROUTES.ADMIN_AUDIT, labelKey: 'nav.audit', icon: ScrollText },
    ],
  },
];
