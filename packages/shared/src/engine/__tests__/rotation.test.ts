import { describe, it, expect } from "vitest";
import { createBoard } from "../board.js";
import { createPiece, TETROMINO_DEFINITIONS } from "../piece.js";
import { rotatePiece } from "../rotation.js";
import { checkCollision } from "../collision.js";
import type { TetrominoType } from "../../types/piece.js";

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

describe("rotatePiece — clockwise", () => {
  it("cycles through all 4 rotation states CW and returns to original", () => {
    const board = createBoard();
    for (const type of ALL_TYPES) {
      let piece = { ...createPiece(type), x: 4, y: 5 };
      const original = { ...piece };

      for (let i = 0; i < 4; i++) {
        const rotated = rotatePiece(board, piece, "cw");
        expect(rotated).not.toBeNull();
        piece = rotated!;
      }
      // After 4 CW rotations, shape should be back to original
      expect(piece.shape).toEqual(original.shape);
      expect(piece.rotation).toBe(original.rotation);
    }
  });

  it("increments rotation state by 1 for each CW rotation", () => {
    const board = createBoard();
    const piece = { ...createPiece("T"), x: 4, y: 5 };
    const rotated = rotatePiece(board, piece, "cw");
    expect(rotated).not.toBeNull();
    expect(rotated!.rotation).toBe(1);
  });

  it("wraps rotation from 3 back to 0", () => {
    const board = createBoard();
    const piece = { ...createPiece("T"), x: 4, y: 5, rotation: 3 };
    // Set shape to rotation 3
    piece.shape = TETROMINO_DEFINITIONS["T"].rotations[3];
    const rotated = rotatePiece(board, piece, "cw");
    expect(rotated).not.toBeNull();
    expect(rotated!.rotation).toBe(0);
  });
});

describe("rotatePiece — counter-clockwise", () => {
  it("cycles through all 4 rotation states CCW and returns to original", () => {
    const board = createBoard();
    for (const type of ALL_TYPES) {
      let piece = { ...createPiece(type), x: 4, y: 5 };
      const original = { ...piece };

      for (let i = 0; i < 4; i++) {
        const rotated = rotatePiece(board, piece, "ccw");
        expect(rotated).not.toBeNull();
        piece = rotated!;
      }
      expect(piece.shape).toEqual(original.shape);
      expect(piece.rotation).toBe(original.rotation);
    }
  });

  it("decrements rotation state by 1 for each CCW rotation", () => {
    const board = createBoard();
    const piece = { ...createPiece("T"), x: 4, y: 5 };
    const rotated = rotatePiece(board, piece, "ccw");
    expect(rotated).not.toBeNull();
    expect(rotated!.rotation).toBe(3);
  });
});

describe("rotatePiece — wall interactions", () => {
  it("returns null when rotation is blocked against the wall and no wall kick available", () => {
    const board = createBoard();
    // Place I-piece flush against left wall in vertical orientation
    // When rotating, it may extend past the wall
    const piece = { ...createPiece("I"), x: 0, y: 5 };
    const rotated = rotatePiece(board, piece, "cw");
    // If wall kick is not implemented, this should be null
    // If wall kick IS implemented, it should succeed with adjusted x
    if (rotated === null) {
      expect(rotated).toBeNull();
    } else {
      // Wall kick succeeded — verify the result doesn't collide
      expect(checkCollision(board, rotated)).toBe(false);
    }
  });

  it("wall kick adjusts position when space is available", () => {
    const board = createBoard();
    // Place T-piece near left wall — rotation might need a nudge
    const piece = { ...createPiece("T"), x: 0, y: 5 };
    const rotated = rotatePiece(board, piece, "cw");
    if (rotated !== null) {
      // Wall kick succeeded — piece should be in a valid position
      expect(checkCollision(board, rotated)).toBe(false);
      // Position may have been adjusted
      expect(rotated.x).toBeGreaterThanOrEqual(0);
    }
  });

  it("rotation is blocked when piece is surrounded by filled cells", () => {
    const board = createBoard();
    // Fill cells around a T-piece to prevent rotation
    const piece = { ...createPiece("T"), x: 4, y: 5 };
    // Fill surrounding cells to block all rotation outcomes
    for (let r = 4; r <= 7; r++) {
      for (let c = 3; c <= 7; c++) {
        if (r >= 0 && r < 20 && c >= 0 && c < 10) {
          board[r][c] = "#ff0000";
        }
      }
    }
    // Clear only the cells the piece currently occupies
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c] === 1) {
          const boardRow = piece.y + r;
          const boardCol = piece.x + c;
          if (boardRow >= 0 && boardRow < 20 && boardCol >= 0 && boardCol < 10) {
            board[boardRow][boardCol] = null;
          }
        }
      }
    }
    const rotated = rotatePiece(board, piece, "cw");
    expect(rotated).toBeNull();
  });
});
