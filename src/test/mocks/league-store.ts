import type {
  Division,
  IndividualMatch,
  RosterEntry,
  TeamMatchStatus,
  TeamOption,
  VenueOption,
} from '@/types/league';
import type { Session } from '@/types/sessions';

import { createLeagueSeed } from './league-seed';

// Rows mirror league-be's tables: foreign keys instead of the nested refs the API returns.
// league-views.ts turns them into response shapes. A session's week_count and
// has_submitted_results are derived per response, so the row leaves them out.
export type SessionRow = Omit<Session, 'week_count' | 'has_submitted_results'>;

export interface TeamRow extends TeamOption {
  divisionId: string;
  venueId: string | null;
}

export interface PlayerRow extends RosterEntry {
  teamId: string;
}

export interface TeamMatchRow {
  id: string;
  divisionId: string;
  weekNo: number;
  homeTeamId: string;
  awayTeamId: string;
  venueId: string | null;
  scheduledAt: string;
  status: TeamMatchStatus;
  homePoints: number;
  awayPoints: number;
}

export interface IndividualMatchRow extends Omit<
  IndividualMatch,
  'homePlayerName' | 'awayPlayerName'
> {
  teamMatchId: string;
}

export interface LeagueStore {
  sessions: SessionRow[];
  divisions: Division[];
  teams: TeamRow[];
  players: PlayerRow[];
  venues: VenueOption[];
  teamMatches: TeamMatchRow[];
  individualMatches: IndividualMatchRow[];
}

// Module state on purpose: the dev worker and every test share one in-memory "database",
// and tests call resetLeagueStore() so each starts from the same seed.
let store: LeagueStore = createLeagueSeed();
let nextMockId = 1;

export const getLeagueStore = (): LeagueStore => {
  return store;
};

export const updateLeagueStore = (recipe: (current: LeagueStore) => LeagueStore): void => {
  store = recipe(store);
};

export const resetLeagueStore = (): void => {
  store = createLeagueSeed();
  nextMockId = 1;
};

export const createMockId = (prefix: string): string => {
  const id = `${prefix}-new-${nextMockId}`;
  nextMockId += 1;

  return id;
};
