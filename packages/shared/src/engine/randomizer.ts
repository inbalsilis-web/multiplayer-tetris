/**
 * 7-bag randomizer for fair piece distribution.
 * Each bag contains exactly one of each tetromino type, shuffled.
 */

import type { TetrominoType } from "../types/piece.js";

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** Create a 7-bag randomizer that yields pieces fairly */
export function createBag(): TetrominoType[] {
  return shuffleArray(ALL_TYPES);
}

export interface BagState {
  bag: TetrominoType[];
}

/** Get the next piece type from a bag, refilling when empty */
export function randomPiece(state: BagState): { type: TetrominoType; bag: TetrominoType[] } {
  let currentBag = state.bag;
  if (currentBag.length === 0) {
    currentBag = createBag();
  }
  const [type, ...rest] = currentBag;
  return { type, bag: rest };
}
