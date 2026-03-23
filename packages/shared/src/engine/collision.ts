/**
 * Collision detection for Tetris pieces.
 */

import type { Board } from "../types/board.js";
import type { Piece } from "../types/piece.js";
import { BOARD_ROWS, BOARD_COLS } from "../constants/game.js";

/** Check if a piece collides with the board walls or locked cells */
export function checkCollision(board: Board, piece: Piece): boolean {
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const boardRow = piece.y + row;
        const boardCol = piece.x + col;

        // Out of bounds (walls/floor)
        if (boardCol < 0 || boardCol >= BOARD_COLS || boardRow >= BOARD_ROWS) {
          return true;
        }

        // Above the board is OK (pieces spawn partially off-screen)
        if (boardRow < 0) continue;

        // Occupied cell
        if (board[boardRow][boardCol] !== null) {
          return true;
        }
      }
    }
  }
  return false;
}
