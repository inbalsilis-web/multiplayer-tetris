/**
 * Hold piece logic — swap the active piece into a hold slot.
 * Pure function: no side effects, shared between client and server.
 */

import type { Board } from "../types/board.js";
import type { Piece, TetrominoType } from "../types/piece.js";
import { createPiece } from "./piece.js";
import { checkCollision } from "./collision.js";

export interface HoldResult {
  /** The new current piece — null when first hold (caller must spawn from queue) or on collision */
  currentPiece: Piece | null;
  /** The piece type now stored in the hold slot */
  heldType: TetrominoType;
  /** True when no piece was previously held — caller must spawn next from queue */
  needsSpawn: boolean;
  /** True when the swapped-in piece collides with the board (game over) */
  collision: boolean;
}

/**
 * Perform a hold/swap operation.
 *
 * @param board      Current board state
 * @param current    The active piece being played
 * @param heldType   The piece type currently in the hold slot (null if empty)
 * @returns          HoldResult describing the new state
 */
export function holdPiece(
  board: Board,
  current: Piece,
  heldType: TetrominoType | null
): HoldResult {
  const storedType = current.type;

  if (heldType !== null) {
    // Swap: bring the held piece back as a fresh piece at spawn position
    const swappedPiece = createPiece(heldType);
    const collision = checkCollision(board, swappedPiece);
    return {
      currentPiece: collision ? null : swappedPiece,
      heldType: storedType,
      needsSpawn: false,
      collision,
    };
  }

  // First hold: store current piece, caller spawns next from queue
  return {
    currentPiece: null,
    heldType: storedType,
    needsSpawn: true,
    collision: false,
  };
}
