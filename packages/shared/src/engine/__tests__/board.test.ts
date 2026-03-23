import { describe, it, expect } from "vitest";
import { BOARD_ROWS, BOARD_COLS } from "../../constants/game.js";
import { createBoard } from "../board.js";

describe("createBoard", () => {
  it("returns a grid with BOARD_ROWS rows", () => {
    const board = createBoard();
    expect(board).toHaveLength(BOARD_ROWS);
  });

  it("returns a grid with BOARD_COLS columns per row", () => {
    const board = createBoard();
    for (const row of board) {
      expect(row).toHaveLength(BOARD_COLS);
    }
  });

  it("returns a 20×10 grid matching the game constants", () => {
    expect(BOARD_ROWS).toBe(20);
    expect(BOARD_COLS).toBe(10);
  });

  it("initializes every cell to null", () => {
    const board = createBoard();
    for (const row of board) {
      for (const cell of row) {
        expect(cell).toBeNull();
      }
    }
  });

  it("returns independent row arrays (no shared references)", () => {
    const board = createBoard();
    board[0][0] = "red";
    expect(board[1][0]).toBeNull();
  });
});
