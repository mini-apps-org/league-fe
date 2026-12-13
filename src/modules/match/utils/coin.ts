import type { MatchSide } from '../services/match.type';

export type CoinFace = 'HEADS' | 'TAILS';

// crypto, not Math.random: the toss decides the night's put-up order.
export const flipCoin = (): CoinFace => {
  const [byte = 0] = crypto.getRandomValues(new Uint8Array(1));

  return byte % 2 === 0 ? 'HEADS' : 'TAILS';
};

// The away team calls the toss.
export const getTossWinner = (call: CoinFace, face: CoinFace): MatchSide => {
  return call === face ? 'AWAY' : 'HOME';
};

export const getOtherSide = (side: MatchSide): MatchSide => {
  return side === 'HOME' ? 'AWAY' : 'HOME';
};
