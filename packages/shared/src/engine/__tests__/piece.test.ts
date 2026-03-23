import { describe, it, expect } from "vitest";
import type { TetrominoType } from "../../types/piece.js";
import { BOARD_COLS } from "../../constants/game.js";
import { createPiece, TETROMINO_DEFINITIONS } from "../piece.js";

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

describe("Tetromino definitions", () => {
  it("defines all 7 tetromino types", () => {
    for (const type of ALL_TYPES) {
      expect(TETROMINO_DEFINITIONS[type]).toBeDefined();
    }
  });

  it("each tetromino has exactly 4 rotation matrices", () => {
    for (const type of ALL_TYPES) {
      const def = TETROMINO_DEFINITIONS[type];
      expect(def.rotations).toHaveLength(4);
    }
  });

  it("each rotation matrix is a non-empty 2D array of 0s and 1s", () => {
    for (const type of ALL_TYPES) {
      for (const rotation of TETROMINO_DEFINITIONS[type].rotations) {
        expect(rotation.length).toBeGreaterThan(0);
        for (const row of rotation) {
          for (const cell of row) {
            expect([0, 1]).toContain(cell);
          }
        }
      }
    }
  });

  it("each rotation has exactly 4 filled cells", () => {
    for (const type of ALL_TYPES) {
      for (const rotation of TETROMINO_DEFINITIONS[type].rotations) {
        const filled = rotation.flat().filter((c) => c === 1).length;
        expect(filled).toBe(4);
      }
    }
  });

  it("O-piece rotations are all identical (it's a square)", () => {
    const rotations = TETROMINO_DEFINITIONS["O"].rotations;
    for (let i = 1; i < rotations.length; i++) {
      expect(rotations[i]).toEqual(rotations[0]);
    }
  });
});

describe("createPiece", () => {
  it("creates a piece with the requested type", () => {
    for (const type of ALL_TYPES) {
      const piece = createPiece(type);
      expect(piece.type).toBe(type);
    }
  });

  it("starts at rotation 0", () => {
    const piece = createPiece("T");
    expect(piece.rotation).toBe(0);
  });

  it("spawns horizontally centered on the board", () => {
    for (const type of ALL_TYPES) {
      const piece = createPiece(type);
      const shapeWidth = piece.shape[0].length;
      const expectedX = Math.floor((BOARD_COLS - shapeWidth) / 2);
      expect(piece.x).toBe(expectedX);
    }
  });

  it("spawns at or above the top of the visible board (y <= 0)", () => {
    for (const type of ALL_TYPES) {
      const piece = createPiece(type);
      expect(piece.y).toBeLessThanOrEqual(0);
    }
  });

  it("shape matches the first rotation of its definition", () => {
    for (const type of ALL_TYPES) {
      const piece = createPiece(type);
      expect(piece.shape).toEqual(TETROMINO_DEFINITIONS[type].rotations[0]);
    }
  });
});
