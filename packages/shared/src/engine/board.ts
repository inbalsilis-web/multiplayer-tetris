/**
 * Board creation and piece locking.
 */

import type { Board, Cell } from "../types/board.js";
import type { Piece } from "../types/piece.js";
import { BOARD_ROWS, BOARD_COLS, PIECE_COLORS } from "../constants/game.js";

/** Create an empty board (20 rows × 10 cols) */
export function createBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from<Cell>({ length: BOARD_COLS }).fill(null)
  );
}

/** Merge a piece into the board (lock in place) */
export function lockPiece(piece: Piece, board: Board): Board {
  const newBoard = board.map((row) => [...row]);
  const color = PIECE_COLORS[piece.type];

  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const boardRow = piece.y + row;
        const boardCol = piece.x + col;
        if (boardRow >= 0 && boardRow < BOARD_ROWS && boardCol >= 0 && boardCol < BOARD_COLS) {
          newBoard[boardRow][boardCol] = color;
        }
      }
    }
  }

  return newBoard;
}
