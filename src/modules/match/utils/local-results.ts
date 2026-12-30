import type { MatchSide, TeamMatch } from '../services/match.type';
import type { MatchState } from './compute-match';
import { computeMatch } from './compute-match';
import { getDraftKey, readDraft } from './draft-store';
import { getMatchSetup } from './match-setup';
import { getTeamIdBySide } from './team-match';

// A match this phone scored to the race: its draft, replayed, is the team's result until the
// scorecard is submitted.
export interface LocalMatchResult {
  order: number;
  state: MatchState;
}

// The matches of the night whose draft on this phone has reached the race, for the viewer's
// team. A match scored on another phone has no draft here.
export const readLocalMatchResults = async (
  teamMatch: TeamMatch,
  viewerSide: MatchSide,
): Promise<LocalMatchResult[]> => {
  const teamId = getTeamIdBySide(teamMatch, viewerSide);
  const results = await Promise.all(
    teamMatch.player_matches.map(async (playerMatch): Promise<LocalMatchResult | null> => {
      const setup = getMatchSetup(playerMatch);
      if (playerMatch.outcome !== 'PLAYED' || !setup) {
        return null;
      }

      const events = await readDraft(
        getDraftKey({
          teamMatchId: teamMatch.id,
          teamId,
          matchOrder: playerMatch.match_order,
          playerMatchId: playerMatch.id,
        }),
      );
      const state = computeMatch(events, setup);

      return state.phase === 'DONE' ? { order: playerMatch.match_order, state } : null;
    }),
  );

  return results.filter((result) => !!result);
};
