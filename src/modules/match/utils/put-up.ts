import type { PutUpCandidate, PutUpCandidates, ReplayRequest } from '../services/match.type';

// The player's skill level would take the team's sum for the night past the cap.
export const isOverSkillLevelCap = (
  candidate: PutUpCandidate,
  candidates: PutUpCandidates,
): boolean => {
  return candidates.skill_level_used + candidate.skill_level > candidates.skill_level_cap;
};

export const hasPlayedTonight = (candidate: PutUpCandidate): boolean => {
  return candidate.played_match_orders.length > 0;
};

// The request asking this player to replay Match `matchOrder`, if they were asked.
export const getReplayRequestFor = (
  replayRequests: ReplayRequest[],
  matchOrder: number,
  playerId: string,
): ReplayRequest | null => {
  return (
    replayRequests.find((request) => {
      return request.match_order === matchOrder && request.player_id === playerId;
    }) ?? null
  );
};

// The requests of Match `matchOrder`, oldest first.
export const getReplayRequestsFor = (
  replayRequests: ReplayRequest[],
  matchOrder: number,
): ReplayRequest[] => {
  return replayRequests.filter((request) => request.match_order === matchOrder);
};

// The players who declined to replay Match `matchOrder`.
export const getDeclinedPlayerIds = (
  replayRequests: ReplayRequest[],
  matchOrder: number,
): string[] => {
  return getReplayRequestsFor(replayRequests, matchOrder)
    .filter((request) => request.status === 'DECLINED')
    .map((request) => request.player_id);
};

// A pick can go to Confirm: a fresh player, or a replay player who agreed to this match.
export const isPickReady = (
  candidate: PutUpCandidate,
  replayRequests: ReplayRequest[],
  matchOrder: number,
): boolean => {
  if (!hasPlayedTonight(candidate)) {
    return true;
  }
  return getReplayRequestFor(replayRequests, matchOrder, candidate.player_id)?.status === 'AGREED';
};

// A pick that can go to Confirm, as a type guard over a pick that may be missing.
export const isReadyPick = (
  candidate: PutUpCandidate | null,
  replayRequests: ReplayRequest[],
  matchOrder: number,
): candidate is PutUpCandidate => {
  return !!candidate && isPickReady(candidate, replayRequests, matchOrder);
};

// The picked player already played tonight and said no to replaying this match, so the pick no
// longer stands.
export const hasDeclinedToReplay = (
  candidate: PutUpCandidate | null,
  declinedPlayerIds: string[],
): boolean => {
  return (
    !!candidate && hasPlayedTonight(candidate) && declinedPlayerIds.includes(candidate.player_id)
  );
};

// The team cannot field a player for Match `matchOrder`: it is short of players, and every
// player who already played and fits under the cap has declined to replay. league-be holds the
// same rule.
export const canRecordForfeit = (candidates: PutUpCandidates, declinedIds: string[]): boolean => {
  if (!candidates.is_short_of_players) {
    return false;
  }

  return !candidates.candidates.some((candidate) => {
    return (
      hasPlayedTonight(candidate) &&
      !isOverSkillLevelCap(candidate, candidates) &&
      !declinedIds.includes(candidate.player_id)
    );
  });
};
