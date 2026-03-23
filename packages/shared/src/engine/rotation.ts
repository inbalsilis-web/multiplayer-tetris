/**
 * Piece rotation with SRS wall kicks.
 */

import type { Board } from "../types/board.js";
import type { Piece } from "../types/piece.js";
import { checkCollision } from "./collision.js";
import { getWallKicks, getRotationShape } from "./piece.js";

/** Rotate a piece with SRS wall kicks. Returns new piece or null if no valid rotation. */
export function rotatePiece(
  board: Board,
  piece: Piece,
  direction: "cw" | "ccw"
): Piece | null {
  const fromRotation = piece.rotation;
  const toRotation =
    direction === "cw"
      ? (fromRotation + 1) % 4
      : (fromRotation + 3) % 4;

  const newShape = getRotationShape(piece.type, toRotation);
  const kicks = getWallKicks(piece.type, fromRotation, toRotation);

  for (const [dx, dy] of kicks) {
    const testX = piece.x + dx;
    const testY = piece.y + dy;
    const testPiece: Piece = {
      ...piece,
      rotation: toRotation,
      shape: newShape,
      x: testX,
      y: testY,
    };

    if (!checkCollision(board, testPiece)) {
      return testPiece;
    }
  }

  return null;
}
