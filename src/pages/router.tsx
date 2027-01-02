import { createBrowserRouter } from 'react-router';

import { RequireAuth } from '@/modules/auth';
import { RequirePermission, RequireRole } from '@/modules/auth';
import { ROLE } from '@/modules/auth';
import { DivisionPageName } from '@/modules/division';
import { PlayerPageName } from '@/modules/player';
import { SessionPageName } from '@/modules/session';
import { TeamPageName } from '@/modules/team';
import { AuditPage } from '@/pages/audit/audit.page';
import { LoginPage } from '@/pages/auth/login.page';
import { DivisionPage } from '@/pages/division/division.page';
import { DivisionsPage } from '@/pages/division/divisions.page';
import { NotFoundPage } from '@/pages/errors/not-found.page';
import { RouteErrorPage } from '@/pages/errors/route-error.page';
import { FeesPage } from '@/pages/fee/fees.page';
import { AppLayout } from '@/pages/layout/app.layout';
import { PrivacyPage } from '@/pages/legal/privacy.page';
import { RulesPage } from '@/pages/legal/rules.page';
import { TeamMatchPage } from '@/pages/match/team-match.page';
import { TeamMatchLivePage } from '@/pages/match/team-match-live.page';
import { TeamMatchPutUpPage } from '@/pages/match/team-match-put-up.page';
import { TeamMatchVerifyPage } from '@/pages/match/team-match-verify.page';
import { PlayerPage } from '@/pages/player/player.page';
import { PlayersPage } from '@/pages/player/players.page';
import { ProfilePage } from '@/pages/profile/profile.page';
import { SchedulePage } from '@/pages/schedule/schedule.page';
import { SessionDetailPage } from '@/pages/session/session-detail.page';
import { SessionSchedulePage } from '@/pages/session/session-schedule.page';
import { SessionsPage } from '@/pages/session/sessions.page';
import { TeamMatchDetailPage } from '@/pages/session/team-match-detail.page';
import { StandingsPage } from '@/pages/standings/standings.page';
import { MemberSessionPage } from '@/pages/team/member-session.page';
import { RosterPage } from '@/pages/team/roster.page';
import { TeamPage } from '@/pages/team/team.page';
import { TeamSettingsPage } from '@/pages/team/team-settings.page';
import { TeamsPage } from '@/pages/team/teams.page';
import { ROUTES } from '@/shared/constants';
import type { RouteHandle } from '@/shared/hooks/usePageTitle';

const titled = (titleKey: RouteHandle['titleKey']): RouteHandle => {
  return { titleKey };
};

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: ROUTES.LOGIN,
        element: <LoginPage />,
      },
      {
        path: ROUTES.RULES,
        element: <RulesPage />,
      },
      {
        path: ROUTES.PRIVACY,
        element: <PrivacyPage />,
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                path: ROUTES.HOME,
                element: <SchedulePage />,
                handle: titled('schedule.title'),
              },
              {
                path: ROUTES.STANDINGS,
                element: <StandingsPage />,
                handle: titled('standings.title'),
              },
              {
                path: ROUTES.PROFILE,
                element: <ProfilePage />,
                handle: titled('profile.title'),
              },

              {
                element: <RequirePermission required="match.read" />,
                children: [
                  {
                    path: ROUTES.TEAM_MATCH,
                    element: <TeamMatchPage />,
                    handle: titled('match.title'),
                  },
                  {
                    path: ROUTES.TEAM_MATCH_PUT_UP,
                    element: <TeamMatchPutUpPage />,
                    handle: titled('match.title'),
                  },
                  {
                    path: ROUTES.TEAM_MATCH_LIVE,
                    element: <TeamMatchLivePage />,
                    handle: titled('liveScoring.title'),
                  },
                  {
                    path: ROUTES.TEAM_MATCH_VERIFY,
                    element: <TeamMatchVerifyPage />,
                    handle: titled('verify.title'),
                  },
                ],
              },

              {
                element: <RequireRole allowed={[ROLE.SUPER_ADMIN, ROLE.CAPTAIN]} />,
                children: [
                  {
                    path: ROUTES.TEAM_ROSTER,
                    element: <RosterPage />,
                    handle: titled('roster.title'),
                  },
                  {
                    path: ROUTES.TEAM_SETTINGS,
                    element: <TeamSettingsPage />,
                    handle: titled('teamSettings.title'),
                  },
                  {
                    path: ROUTES.TEAM_MEMBER_SESSION,
                    element: <MemberSessionPage />,
                    handle: titled('memberSession.title'),
                  },
                ],
              },

              {
                element: <RequireRole allowed={[ROLE.SUPER_ADMIN]} />,
                children: [
                  {
                    path: ROUTES.ADMIN_PLAYERS,
                    element: <PlayersPage />,
                    handle: titled('admin.playersTitle'),
                  },
                  {
                    path: ROUTES.ADMIN_PLAYER,
                    element: <PlayerPage />,
                    handle: { ...titled('players.detail.title'), PageName: PlayerPageName },
                  },
                  {
                    path: ROUTES.ADMIN_SESSIONS,
                    element: <SessionsPage />,
                    handle: titled('admin.sessions.title'),
                  },
                  {
                    path: ROUTES.ADMIN_SESSION,
                    element: <SessionDetailPage />,
                    handle: { ...titled('admin.sessions.detailTitle'), PageName: SessionPageName },
                  },
                  {
                    path: ROUTES.ADMIN_SESSION_SCHEDULE,
                    element: <SessionSchedulePage />,
                    handle: {
                      ...titled('schedule.title'),
                      parent: {
                        ...titled('admin.sessions.detailTitle'),
                        PageName: SessionPageName,
                        path: ROUTES.ADMIN_SESSION,
                      },
                    },
                  },
                  {
                    path: ROUTES.ADMIN_SESSION_MATCH,
                    element: <TeamMatchDetailPage />,
                    handle: titled('admin.sessions.matchTitle'),
                  },
                  {
                    path: ROUTES.ADMIN_TEAMS,
                    element: <TeamsPage />,
                    handle: titled('admin.teamsTitle'),
                  },
                  {
                    path: ROUTES.ADMIN_TEAM,
                    element: <TeamPage />,
                    handle: { ...titled('teams.detail.title'), PageName: TeamPageName },
                  },
                  {
                    path: ROUTES.ADMIN_DIVISIONS,
                    element: <DivisionsPage />,
                    handle: titled('admin.divisionsTitle'),
                  },
                  {
                    path: ROUTES.ADMIN_DIVISION,
                    element: <DivisionPage />,
                    handle: { ...titled('divisions.detail.title'), PageName: DivisionPageName },
                  },
                  {
                    path: ROUTES.ADMIN_FEES,
                    element: <FeesPage />,
                    handle: titled('admin.feesTitle'),
                  },
                  {
                    path: ROUTES.ADMIN_AUDIT,
                    element: <AuditPage />,
                    handle: titled('admin.auditTitle'),
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
