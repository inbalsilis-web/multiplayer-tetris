/**
 * Piece movement (left/right/down) and hard drop.
 */

import type { Board } from "../types/board.js";
import type { Piece } from "../types/piece.js";
import { checkCollision } from "./collision.js";

/** Move a piece left, right, or down. Returns new piece or null if blocked. */
export function movePiece(
  board: Board,
  piece: Piece,
  direction: "left" | "right" | "down"
): Piece | null {
  const dx = direction === "left" ? -1 : direction === "right" ? 1 : 0;
  const dy = direction === "down" ? 1 : 0;
  const moved: Piece = { ...piece, x: piece.x + dx, y: piece.y + dy };

  if (checkCollision(board, moved)) {
    return null;
  }

  return moved;
}

/** Hard drop: move piece to the lowest valid row. */
export function hardDrop(board: Board, piece: Piece): Piece {
  let dropY = piece.y;

  while (!checkCollision(board, { ...piece, y: dropY + 1 })) {
    dropY++;
  }

  return { ...piece, y: dropY };
}

/** Get the ghost piece Y position (where the piece would land) */
export function getGhostY(board: Board, piece: Piece): number {
  let ghostY = piece.y;

  while (!checkCollision(board, { ...piece, y: ghostY + 1 })) {
    ghostY++;
  }

  return ghostY;
}
