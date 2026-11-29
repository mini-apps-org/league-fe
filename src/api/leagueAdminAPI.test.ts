import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { apiUrl, envelope } from '@/test/handlers';
import { getLeagueStore } from '@/test/mocks/league-store';
import { server } from '@/test/server';

import { ENDPOINTS } from './endpoints';
import { LeagueAdminAPI } from './leagueAdminAPI';

const SESSION_WIRE = {
  id: 'session-new',
  league_id: 'league-1',
  name: 'Spring 2027',
  session_type: 'SPRING',
  season_year: 2027,
  starts_on: '2027-01-10',
  ends_on: '2027-04-30',
  status: 'DRAFT',
  is_active: false,
  week_count: 0,
  has_submitted_results: false,
  created_at: '2026-11-25T00:00:00Z',
  updated_at: '2026-11-25T00:00:00Z',
};

interface CapturedWrite {
  method: 'post' | 'patch';
  path: string;
  response: Record<string, unknown>;
}

const captureRequestBody = ({ method, path, response }: CapturedWrite): (() => unknown) => {
  let captured: unknown;

  server.use(
    http[method](apiUrl(path), async ({ request }) => {
      captured = await request.json();

      return envelope(response);
    }),
  );

  return () => {
    return captured;
  };
};

describe('LeagueAdminAPI sessions', () => {
  it('sends list filters as league-be query params and returns them as league-be sends them', async () => {
    let search = '';
    server.use(
      http.get(apiUrl(ENDPOINTS.SESSIONS), ({ request }) => {
        search = new URL(request.url).search;

        return HttpResponse.json({
          data: [SESSION_WIRE],
          metadata: { count: 1, total: 1, has_more: false },
        });
      }),
    );

    const sessions = await LeagueAdminAPI.fetchSessions({
      session_type: 'SPRING',
      season_year: 2027,
      sort: '-starts_on',
    });

    expect(search).toBe('?session_type=SPRING&season_year=2027&sort=-starts_on&limit=200');
    expect(sessions[0]).toMatchObject({ session_type: 'SPRING', season_year: 2027, week_count: 0 });
  });

  it('follows next_cursor until the last page', async () => {
    const cursors: (string | null)[] = [];
    server.use(
      http.get(apiUrl(ENDPOINTS.SESSIONS), ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor');
        cursors.push(cursor);

        if (cursor === null) {
          return HttpResponse.json({
            data: [SESSION_WIRE],
            metadata: { count: 1, total: 2, has_more: true, next_cursor: 'page-2' },
          });
        }

        return HttpResponse.json({
          data: [{ ...SESSION_WIRE, id: 'session-2' }],
          metadata: { count: 1, has_more: false },
        });
      }),
    );

    const sessions = await LeagueAdminAPI.fetchSessions({});

    expect(cursors).toStrictEqual([null, 'page-2']);
    expect(sessions.map((session) => session.id)).toStrictEqual(['session-new', 'session-2']);
  });

  it('fetches one page with its total and next cursor', async () => {
    let search = '';
    server.use(
      http.get(apiUrl(ENDPOINTS.SESSIONS), ({ request }) => {
        search = new URL(request.url).search;

        return HttpResponse.json({
          data: [SESSION_WIRE],
          metadata: { count: 1, total: 11, has_more: true, next_cursor: 'page-2' },
        });
      }),
    );

    const page = await LeagueAdminAPI.fetchSessionPage({ status: 'DRAFT' }, { limit: 10 });

    expect(search).toBe('?status=DRAFT&limit=10');
    expect(page.metadata.total).toBe(11);
    expect(page.metadata.next_cursor).toBe('page-2');
    expect(page.data.map((session) => session.id)).toStrictEqual(['session-new']);
  });

  it('creates a session', async () => {
    const getBody = captureRequestBody({
      method: 'post',
      path: ENDPOINTS.SESSIONS,
      response: SESSION_WIRE,
    });

    const created = await LeagueAdminAPI.createSession({
      name: 'Spring 2027',
      session_type: 'SPRING',
      season_year: 2027,
      starts_on: '2027-01-10',
      ends_on: '2027-04-30',
    });

    expect(getBody()).toStrictEqual({
      name: 'Spring 2027',
      session_type: 'SPRING',
      season_year: 2027,
      starts_on: '2027-01-10',
      ends_on: '2027-04-30',
    });
    expect(created).toMatchObject({ id: 'session-new', starts_on: '2027-01-10', is_active: false });
  });

  it('patches only the changed fields', async () => {
    const getBody = captureRequestBody({
      method: 'patch',
      path: `${ENDPOINTS.SESSIONS}/session-new`,
      response: { ...SESSION_WIRE, is_active: true },
    });

    const updated = await LeagueAdminAPI.updateSession('session-new', { is_active: true });

    expect(getBody()).toStrictEqual({ is_active: true });
    expect(updated.is_active).toBe(true);
  });

  it('reads the default mock, which answers in league-be’s shape', async () => {
    const seeded = getLeagueStore().sessions[0];
    if (!seeded) {
      throw new Error('the league seed has no sessions');
    }

    const session = await LeagueAdminAPI.fetchSession(seeded.id);

    expect(session).toMatchObject({
      id: seeded.id,
      name: seeded.name,
      league_id: seeded.league_id,
    });
  });
});
