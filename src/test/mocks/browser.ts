import { setupWorker } from 'msw/browser';

import { teamLookupHandlers } from './handlers/team-lookups';

// Dev only: the Teams pickers' division and venue lists, which league-be does not serve yet.
// Everything else, sessions, sign-in and /me included, goes to the real backend.
export const worker = setupWorker(...teamLookupHandlers);
