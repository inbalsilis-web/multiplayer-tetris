/**
 * Tests for holdPiece engine function.
 */

import { describe, it, expect } from "vitest";
import { holdPiece } from "../hold.js";
import { createBoard, lockPiece } from "../board.js";
import { createPiece } from "../piece.js";
import type { Board } from "../../types/board.js";
import type { TetrominoType } from "../../types/piece.js";
import { BOARD_COLS } from "../../constants/game.js";

describe("holdPiece", () => {
  it("first hold: stores current piece type and signals needsSpawn", () => {
    const board = createBoard();
    const current = createPiece("T");
    const result = holdPiece(board, current, null);

    expect(result.heldType).toBe("T");
    expect(result.needsSpawn).toBe(true);
    expect(result.currentPiece).toBeNull();
    expect(result.collision).toBe(false);
  });

  it("swap: returns new piece from held type, stores current type", () => {
    const board = createBoard();
    const current = createPiece("S");
    const result = holdPiece(board, current, "I");

    expect(result.heldType).toBe("S");
    expect(result.needsSpawn).toBe(false);
    expect(result.collision).toBe(false);
    expect(result.currentPiece).not.toBeNull();
    expect(result.currentPiece!.type).toBe("I");
    // Swapped piece spawns at default position (top center, rotation 0)
    expect(result.currentPiece!.rotation).toBe(0);
    expect(result.currentPiece!.y).toBe(0);
  });

  it("swap: returns piece at spawn position regardless of current position", () => {
    const board = createBoard();
    const current = createPiece("L");
    // Simulate the piece having moved down
    current.y = 10;
    current.x = 2;

    const result = holdPiece(board, current, "J");

    expect(result.currentPiece!.y).toBe(0);
    expect(result.currentPiece!.x).toBe(Math.floor((BOARD_COLS - 3) / 2));
  });

  it("swap: detects collision when board is stacked high", () => {
    let board = createBoard();

    // Fill the top rows to force a collision on spawn
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        board[row][col] = "#ff0000";
      }
    }

    const current = createPiece("O");
    current.y = 15; // Piece is way down the board
    const result = holdPiece(board, current, "T");

    expect(result.collision).toBe(true);
    expect(result.currentPiece).toBeNull();
    expect(result.heldType).toBe("O");
    expect(result.needsSpawn).toBe(false);
  });

  it("first hold with different piece types", () => {
    const board = createBoard();
    const types: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

    for (const type of types) {
      const current = createPiece(type);
      const result = holdPiece(board, current, null);
      expect(result.heldType).toBe(type);
      expect(result.needsSpawn).toBe(true);
      expect(result.collision).toBe(false);
    }
  });

  it("swap preserves correct types through multiple swaps", () => {
    const board = createBoard();

    // First hold: store T
    const piece1 = createPiece("T");
    const result1 = holdPiece(board, piece1, null);
    expect(result1.heldType).toBe("T");
    expect(result1.needsSpawn).toBe(true);

    // Swap: current=S, held=T → current becomes T, held becomes S
    const piece2 = createPiece("S");
    const result2 = holdPiece(board, piece2, result1.heldType);
    expect(result2.heldType).toBe("S");
    expect(result2.currentPiece!.type).toBe("T");
    expect(result2.needsSpawn).toBe(false);

    // Swap again: current=T (from result2), held=S → current becomes S, held becomes T
    const result3 = holdPiece(board, result2.currentPiece!, result2.heldType);
    expect(result3.heldType).toBe("T");
    expect(result3.currentPiece!.type).toBe("S");
  });

  it("swap on nearly full board with gap still works", () => {
    let board = createBoard();

    // Fill rows 2-19 but leave rows 0-1 clear
    for (let row = 2; row < 20; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        board[row][col] = "#ff0000";
      }
    }

    const current = createPiece("O");
    current.y = 0;
    // O piece is 2x2, spawns at y=0 — should fit in rows 0-1
    const result = holdPiece(board, current, "O");

    expect(result.collision).toBe(false);
    expect(result.currentPiece).not.toBeNull();
    expect(result.currentPiece!.type).toBe("O");
  });
});
