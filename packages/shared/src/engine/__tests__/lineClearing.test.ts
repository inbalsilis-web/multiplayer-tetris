import { describe, it, expect } from "vitest";
import { BOARD_ROWS, BOARD_COLS } from "../../constants/game.js";
import { createBoard } from "../board.js";
import { clearLines } from "../lineClearing.js";

function fillRow(board: (string | null)[][], row: number): void {
  for (let c = 0; c < BOARD_COLS; c++) {
    board[row][c] = "#ff0000";
  }
}

describe("clearLines", () => {
  it("detects and clears a single full row", () => {
    const board = createBoard();
    fillRow(board, BOARD_ROWS - 1);
    const { board: newBoard, linesCleared } = clearLines(board);
    expect(linesCleared).toBe(1);
    // Bottom row should now be empty
    for (const cell of newBoard[BOARD_ROWS - 1]) {
      expect(cell).toBeNull();
    }
  });

  it("clears multiple full rows simultaneously", () => {
    const board = createBoard();
    fillRow(board, BOARD_ROWS - 1);
    fillRow(board, BOARD_ROWS - 2);
    fillRow(board, BOARD_ROWS - 3);
    const { linesCleared } = clearLines(board);
    expect(linesCleared).toBe(3);
  });

  it("clears all 4 bottom rows (Tetris clear)", () => {
    const board = createBoard();
    for (let r = BOARD_ROWS - 4; r < BOARD_ROWS; r++) {
      fillRow(board, r);
    }
    const { linesCleared } = clearLines(board);
    expect(linesCleared).toBe(4);
  });

  it("does not clear a partial row", () => {
    const board = createBoard();
    // Fill all but one cell in bottom row
    for (let c = 0; c < BOARD_COLS - 1; c++) {
      board[BOARD_ROWS - 1][c] = "#ff0000";
    }
    const { board: newBoard, linesCleared } = clearLines(board);
    expect(linesCleared).toBe(0);
    // Bottom row should be unchanged
    expect(newBoard[BOARD_ROWS - 1][0]).toBe("#ff0000");
    expect(newBoard[BOARD_ROWS - 1][BOARD_COLS - 1]).toBeNull();
  });

  it("rows above cleared lines drop down", () => {
    const board = createBoard();
    // Place a block in row 17, then fill row 18 and 19
    board[BOARD_ROWS - 3][5] = "#00ff00"; // row 17
    fillRow(board, BOARD_ROWS - 2); // row 18
    fillRow(board, BOARD_ROWS - 1); // row 19

    const { board: newBoard, linesCleared } = clearLines(board);
    expect(linesCleared).toBe(2);
    // The green block that was at row 17 should now be at row 19
    expect(newBoard[BOARD_ROWS - 1][5]).toBe("#00ff00");
  });

  it("returns 0 lines cleared for an empty board", () => {
    const board = createBoard();
    const { linesCleared } = clearLines(board);
    expect(linesCleared).toBe(0);
  });

  it("preserves the board dimensions after clearing", () => {
    const board = createBoard();
    fillRow(board, BOARD_ROWS - 1);
    const { board: newBoard } = clearLines(board);
    expect(newBoard).toHaveLength(BOARD_ROWS);
    for (const row of newBoard) {
      expect(row).toHaveLength(BOARD_COLS);
    }
  });

  it("does not mutate the original board", () => {
    const board = createBoard();
    fillRow(board, BOARD_ROWS - 1);
    const originalSnapshot = JSON.stringify(board);
    clearLines(board);
    expect(JSON.stringify(board)).toBe(originalSnapshot);
  });

  it("handles non-contiguous full rows", () => {
    const board = createBoard();
    fillRow(board, BOARD_ROWS - 1); // row 19
    // row 18 is partial
    board[BOARD_ROWS - 2][0] = "#00ff00";
    fillRow(board, BOARD_ROWS - 3); // row 17

    const { linesCleared } = clearLines(board);
    expect(linesCleared).toBe(2);
  });
});
