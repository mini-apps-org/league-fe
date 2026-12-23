import type { MatchSide, PlayerMatch } from '../services/match.type';
import { getOtherSide } from './coin';
import { editRack, getMatchPoints } from './edit-rack';
import type { RackOutcome } from './rack-outcome';
import { BREAK_OUTCOMES, isShooterWinOutcome } from './rack-outcome';
import { loadSentRacks } from './submission';

// One tap on the scorekeeper, appended to the draft. The draft is this list; the screen is
// computeMatch(events), so undo, reset and reload all replay the same list.
export type ScoreEvent =
  | { type: 'LAG_WON'; side: MatchSide }
  | { type: 'TURN_OVER' }
  | { type: 'DEFENSIVE_SHOT' }
  | { type: 'TIMEOUT' }
  | { type: 'RACK_WON'; outcome: RackOutcome }
  | { type: 'RACK_STARTED' }
  // A finished rack fixed afterwards: its winner or how it ended.
  | { type: 'RACK_EDITED'; rackNo: number; winner: MatchSide; outcome: RackOutcome }
  // The team's sent result, to correct it: the first event of a correction's draft.
  | { type: 'SENT_RESULT_LOADED'; lagWinner: MatchSide; racks: Rack[] }
  | { type: 'UNDO' }
  | { type: 'MATCH_RESET' };

export type MatchPhase = 'PRELAG' | 'LIVE' | 'BETWEEN_RACKS' | 'DONE';

export type PerSide<T> = Record<MatchSide, T>;

export interface MatchSetup {
  races: PerSide<number>;
  skillLevels: PerSide<number>;
}

export interface Rack {
  no: number;
  breaker: MatchSide;
  winner: MatchSide;
  outcome: RackOutcome;
  innings: number;
  // Each player's innings in this rack: visits to the table, not counting the break visit
  // unless the rack ended on it.
  playerInnings: PerSide<number>;
  defensiveShots: PerSide<number>;
}

export interface MatchState {
  phase: MatchPhase;
  lagWinner: MatchSide | null;
  breaker: MatchSide;
  shooter: MatchSide;
  // The breaker has not turned the table over yet this rack: BR and 8OB are still possible.
  isBreakersFirstTurn: boolean;
  rackInnings: number;
  matchInnings: number;
  games: PerSide<number>;
  defensiveShots: PerSide<number>;
  rackDefensiveShots: PerSide<number>;
  // A player's inning is one visit to the table: it ends on a turn over or with the rack. The
  // break visit counts only when the rack ends on it.
  playerInnings: PerSide<number>;
  rackPlayerInnings: PerSide<number>;
  timeoutsLeft: PerSide<number>;
  racks: Rack[];
  winner: MatchSide | null;
  points: PerSide<number> | null;
  // The event UNDO would take back, for its label; null when there is nothing to undo.
  lastEvent: ScoreEvent | null;
}

const LOW_SKILL_LEVEL = 3;

// APA 8-Ball: skill level 3 and under get two time-outs a rack, the rest one.
const getTimeoutsPerRack = (skillLevel: number): number => {
  return skillLevel <= LOW_SKILL_LEVEL ? 2 : 1;
};

const zeroPerSide = (): PerSide<number> => {
  return { HOME: 0, AWAY: 0 };
};

const addOne = (counts: PerSide<number>, side: MatchSide): PerSide<number> => {
  return { ...counts, [side]: counts[side] + 1 };
};

const getInitialState = (setup: MatchSetup): MatchState => {
  return {
    phase: 'PRELAG',
    lagWinner: null,
    breaker: 'HOME',
    shooter: 'HOME',
    isBreakersFirstTurn: true,
    rackInnings: 0,
    matchInnings: 0,
    games: zeroPerSide(),
    defensiveShots: zeroPerSide(),
    rackDefensiveShots: zeroPerSide(),
    playerInnings: zeroPerSide(),
    rackPlayerInnings: zeroPerSide(),
    timeoutsLeft: {
      HOME: getTimeoutsPerRack(setup.skillLevels.HOME),
      AWAY: getTimeoutsPerRack(setup.skillLevels.AWAY),
    },
    racks: [],
    winner: null,
    points: null,
    lastEvent: null,
  };
};

const startRack = (state: MatchState, setup: MatchSetup, breaker: MatchSide): MatchState => {
  return {
    ...state,
    phase: 'LIVE',
    breaker,
    shooter: breaker,
    isBreakersFirstTurn: true,
    rackInnings: 0,
    rackDefensiveShots: zeroPerSide(),
    rackPlayerInnings: zeroPerSide(),
    timeoutsLeft: {
      HOME: getTimeoutsPerRack(setup.skillLevels.HOME),
      AWAY: getTimeoutsPerRack(setup.skillLevels.AWAY),
    },
  };
};

const winRack = (state: MatchState, setup: MatchSetup, outcome: RackOutcome): MatchState => {
  if (
    BREAK_OUTCOMES.includes(outcome) &&
    !(state.isBreakersFirstTurn && state.shooter === state.breaker)
  ) {
    return state;
  }

  const winner = isShooterWinOutcome(outcome) ? state.shooter : getOtherSide(state.shooter);
  const games = { ...state.games, [winner]: state.games[winner] + 1 };
  // The rack ends the shooter's visit, so it counts as one of their innings. That includes a
  // rack that ends on the break visit (break and run: 1 for the breaker, 0 for the other).
  const playerInnings = addOne(state.playerInnings, state.shooter);
  const rackPlayerInnings = addOne(state.rackPlayerInnings, state.shooter);
  const rack: Rack = {
    no: state.racks.length + 1,
    breaker: state.breaker,
    winner,
    outcome,
    innings: state.rackInnings,
    playerInnings: rackPlayerInnings,
    defensiveShots: state.rackDefensiveShots,
  };
  const isMatchWon = games[winner] >= setup.races[winner];
  const points = isMatchWon ? getMatchPoints(games, setup) : null;

  return {
    ...state,
    phase: isMatchWon ? 'DONE' : 'BETWEEN_RACKS',
    games,
    playerInnings,
    rackPlayerInnings,
    racks: [...state.racks, rack],
    // The rack's winner breaks the next one.
    breaker: winner,
    shooter: winner,
    winner: isMatchWon ? winner : null,
    points,
  };
};

// One event on the state; an event that does not fit the phase changes nothing.
const applyEvent = (state: MatchState, setup: MatchSetup, event: ScoreEvent): MatchState => {
  switch (event.type) {
    case 'LAG_WON':
      if (state.phase !== 'PRELAG') {
        return state;
      }
      return { ...startRack(state, setup, event.side), lagWinner: event.side };

    case 'TURN_OVER': {
      if (state.phase !== 'LIVE') {
        return state;
      }
      // An inning is over once the player who did not break hands the table back.
      const endsInning = state.shooter !== state.breaker;
      // The break visit is not a player inning; only a rack that ends on it counts (winRack).
      const isBreakVisit = state.isBreakersFirstTurn && state.shooter === state.breaker;
      return {
        ...state,
        shooter: getOtherSide(state.shooter),
        isBreakersFirstTurn: false,
        rackInnings: state.rackInnings + (endsInning ? 1 : 0),
        matchInnings: state.matchInnings + (endsInning ? 1 : 0),
        playerInnings: isBreakVisit
          ? state.playerInnings
          : addOne(state.playerInnings, state.shooter),
        rackPlayerInnings: isBreakVisit
          ? state.rackPlayerInnings
          : addOne(state.rackPlayerInnings, state.shooter),
      };
    }

    case 'DEFENSIVE_SHOT': {
      if (state.phase !== 'LIVE') {
        return state;
      }
      const shooter = state.shooter;
      return {
        ...state,
        defensiveShots: { ...state.defensiveShots, [shooter]: state.defensiveShots[shooter] + 1 },
        rackDefensiveShots: {
          ...state.rackDefensiveShots,
          [shooter]: state.rackDefensiveShots[shooter] + 1,
        },
      };
    }

    case 'TIMEOUT': {
      const shooter = state.shooter;
      if (state.phase !== 'LIVE' || state.timeoutsLeft[shooter] === 0) {
        return state;
      }
      return {
        ...state,
        timeoutsLeft: { ...state.timeoutsLeft, [shooter]: state.timeoutsLeft[shooter] - 1 },
      };
    }

    case 'RACK_WON':
      return state.phase === 'LIVE' ? winRack(state, setup, event.outcome) : state;

    case 'RACK_STARTED':
      return state.phase === 'BETWEEN_RACKS' ? startRack(state, setup, state.breaker) : state;

    case 'RACK_EDITED':
      return editRack(state, setup, event);

    case 'SENT_RESULT_LOADED':
      return loadSentRacks(state, setup, event);

    case 'MATCH_RESET':
      return getInitialState(setup);

    case 'UNDO':
      return state;
  }
};

// A reset and a loaded sent result are where undo stops.
const isUndoBarrier = (event: ScoreEvent): boolean => {
  return event.type === 'MATCH_RESET' || event.type === 'SENT_RESULT_LOADED';
};

// UNDO takes back the event before it, but not a barrier; undoing again goes one further.
const getEffectiveEvents = (events: ScoreEvent[]): ScoreEvent[] => {
  const effective: ScoreEvent[] = [];

  events.forEach((event) => {
    if (event.type !== 'UNDO') {
      effective.push(event);
      return;
    }

    const last = effective.at(-1);
    if (last && !isUndoBarrier(last)) {
      effective.pop();
    }
  });

  return effective;
};

// The whole scorekeeper: the draft's events replayed onto an empty match.
export const computeMatch = (events: ScoreEvent[], setup: MatchSetup): MatchState => {
  const effective = getEffectiveEvents(events);
  const state = effective.reduce(
    (current, event) => applyEvent(current, setup, event),
    getInitialState(setup),
  );
  const lastEvent = effective.at(-1) ?? null;

  return { ...state, lastEvent: lastEvent && isUndoBarrier(lastEvent) ? null : lastEvent };
};

// The races and skill levels put up for the match; null for a row put up without them.
export const getMatchSetup = (playerMatch: PlayerMatch): MatchSetup | null => {
  const { home_race, away_race, home_skill_level, away_skill_level } = playerMatch;

  if (
    home_race === null ||
    away_race === null ||
    home_skill_level === null ||
    away_skill_level === null
  ) {
    return null;
  }

  return {
    races: { HOME: home_race, AWAY: away_race },
    skillLevels: { HOME: home_skill_level, AWAY: away_skill_level },
  };
};
