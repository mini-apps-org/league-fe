import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { invalidateKeys } from '@/shared/configs/query-client';
import type { ApiRequestError } from '@/shared/utils/errors';

import type { LocalMatchResult } from '../utils/local-results';
import { readLocalMatchResults } from '../utils/local-results';
import { getPlayerMatchResultInput } from '../utils/submission';
import { MatchesAPI } from './match.api';
import { MATCH_KEYS, matchQueries } from './match.hook';
import type { TeamMatch } from './match.type';
import type { TeamMatchScorecards } from './scorecard.type';

export const scorecardQueries = {
  teamMatch: (teamMatchId: string) => {
    return queryOptions({
      queryKey: [...MATCH_KEYS.ALL, 'scorecards', teamMatchId],
      queryFn: () => {
        return MatchesAPI.fetchTeamMatchScorecards(teamMatchId);
      },
    });
  },

  // This phone's finished drafts for the viewer's team, read from IndexedDB; none for a viewer
  // on neither roster. Keyed on the put-up matches, so a put-up or a reset reads them again;
  // always stale, so the night reads them on every visit.
  localResults: (teamMatch: TeamMatch) => {
    const viewerSide = teamMatch.viewer_side;
    const playerMatchIds = teamMatch.player_matches.map((playerMatch) => playerMatch.id);

    // Keyed on the ids, not the whole team match: every poll returns a new one, and the drafts
    // only change with a put-up, a reset or a tap on this phone.
    // eslint-disable-next-line @tanstack/query/exhaustive-deps
    return queryOptions({
      queryKey: [...MATCH_KEYS.ALL, 'local-results', teamMatch.id, viewerSide, playerMatchIds],
      queryFn: async (): Promise<LocalMatchResult[]> => {
        return viewerSide ? readLocalMatchResults(teamMatch, viewerSide) : [];
      },
      enabled: !!viewerSide,
      staleTime: 0,
    });
  },
};

interface TeamMatchScorecardsQueryOptions {
  // Ask only when the viewer is on a roster: nobody else may read a scorecard.
  isEnabled: boolean;
}

export const useTeamMatchScorecards = (
  teamMatchId: string,
  { isEnabled }: TeamMatchScorecardsQueryOptions,
): UseQueryResult<TeamMatchScorecards> => {
  return useQuery({ ...scorecardQueries.teamMatch(teamMatchId), enabled: isEnabled });
};

export const useLocalMatchResults = (teamMatch: TeamMatch): LocalMatchResult[] => {
  const { data } = useQuery(scorecardQueries.localResults(teamMatch));

  return data ?? [];
};

export interface SubmitTeamScorecardVariables {
  teamMatchId: string;
  // The finished matches from this phone's drafts, sent before the scorecard.
  results: LocalMatchResult[];
}

// The team's submit: each finished match goes into the team's submission in order, under the
// scorekeeper's version (claimed again, which keeps the holder's), then the scorecard is
// submitted. A failure stops there; sending again overwrites what already went in. The answer
// replaces the cached scorecards, and the night refetches.
export const useSubmitTeamMatchScorecard = (): UseMutationResult<
  TeamMatchScorecards,
  ApiRequestError,
  SubmitTeamScorecardVariables
> => {
  const queryClient = useQueryClient();

  return useMutation<TeamMatchScorecards, ApiRequestError, SubmitTeamScorecardVariables>({
    mutationFn: async ({ teamMatchId, results }) => {
      for (const { order, state } of results) {
        const scorekeeper = await MatchesAPI.claimScorekeeper(teamMatchId, order);
        await MatchesAPI.submitPlayerMatchResult(teamMatchId, order, {
          ...getPlayerMatchResultInput(state),
          // A claim that succeeds always answers with the match's version.
          scorekeeper_version: scorekeeper.version ?? 0,
        });
      }

      return MatchesAPI.submitTeamMatchScorecard(teamMatchId);
    },
    onSuccess: (scorecards, { teamMatchId }) => {
      queryClient.setQueryData(scorecardQueries.teamMatch(teamMatchId).queryKey, scorecards);
    },
    onSettled: async (_, __, { teamMatchId }) => {
      await invalidateKeys(queryClient, [
        matchQueries.teamMatch(teamMatchId).queryKey,
        [...MATCH_KEYS.ALL, 'submission', teamMatchId],
      ]);
    },
  });
};
