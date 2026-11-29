import { individualMatchHandlers } from './individual-matches';
import { lookupHandlers } from './lookups';
import { teamMatchHandlers } from './team-matches';

export const leagueHandlers = [...lookupHandlers, ...teamMatchHandlers, ...individualMatchHandlers];
