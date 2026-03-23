import { describe, it, expect } from "vitest";
import type { Piece } from "../../types/piece.js";
import { BOARD_ROWS, BOARD_COLS } from "../../constants/game.js";
import { createBoard } from "../board.js";
import { createPiece } from "../piece.js";
import { checkCollision } from "../collision.js";

function makePieceAt(
  type: "I" | "O" | "T" | "S" | "Z" | "J" | "L",
  x: number,
  y: number,
): Piece {
  const piece = createPiece(type);
  return { ...piece, x, y };
}

describe("checkCollision", () => {
  it("returns false for a piece in a valid position on an empty board", () => {
    const board = createBoard();
    const piece = makePieceAt("T", 4, 0);
    expect(checkCollision(board, piece)).toBe(false);
  });

  it("returns true when piece extends past the left wall", () => {
    const board = createBoard();
    const piece = makePieceAt("T", -1, 5);
    expect(checkCollision(board, piece)).toBe(true);
  });

  it("returns true when piece extends past the right wall", () => {
    const board = createBoard();
    const piece = makePieceAt("T", BOARD_COLS, 5);
    expect(checkCollision(board, piece)).toBe(true);
  });

  it("returns true when piece extends below the floor", () => {
    const board = createBoard();
    const piece = makePieceAt("T", 4, BOARD_ROWS);
    expect(checkCollision(board, piece)).toBe(true);
  });

  it("returns true when piece overlaps an existing block on the board", () => {
    const board = createBoard();
    // Place a block where T-piece center would be
    const piece = makePieceAt("O", 4, 5);
    board[5][4] = "#ff0000";
    expect(checkCollision(board, piece)).toBe(true);
  });

  it("returns false when piece is adjacent to but not overlapping existing blocks", () => {
    const board = createBoard();
    // Fill row 10 completely
    for (let c = 0; c < BOARD_COLS; c++) {
      board[10][c] = "#ff0000";
    }
    // Place piece just above the filled row
    const piece = makePieceAt("O", 4, 8);
    expect(checkCollision(board, piece)).toBe(false);
  });

  it("returns false when piece is in the center of the empty board", () => {
    const board = createBoard();
    const piece = makePieceAt("I", 3, 10);
    expect(checkCollision(board, piece)).toBe(false);
  });

  it("returns true when any single filled cell of the piece is out of bounds", () => {
    const board = createBoard();
    // I-piece is 4 wide; at x=8 on a 10-col board, it would be at cols 8,9,10,11
    const piece = makePieceAt("I", 8, 0);
    expect(checkCollision(board, piece)).toBe(true);
  });
});
