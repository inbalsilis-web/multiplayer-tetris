/**
 * Line clearing logic.
 */

import type { Board } from "../types/board.js";
import type { Cell } from "../types/board.js";
import { BOARD_ROWS, BOARD_COLS } from "../constants/game.js";

/** Clear completed lines. Returns { board, linesCleared } */
export function clearLines(board: Board): { board: Board; linesCleared: number } {
  const remainingRows = board.filter((row) => row.some((cell) => cell === null));
  const linesCleared = BOARD_ROWS - remainingRows.length;

  if (linesCleared === 0) {
    return { board, linesCleared: 0 };
  }

  const emptyRows: Board = Array.from({ length: linesCleared }, () =>
    Array.from<Cell>({ length: BOARD_COLS }).fill(null)
  );

  return {
    board: [...emptyRows, ...remainingRows],
    linesCleared,
  };
}
