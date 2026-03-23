import { describe, it, expect } from "vitest";
import type { TetrominoType } from "../../types/piece.js";
import { randomPiece } from "../randomizer.js";

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

describe("randomPiece / 7-bag randomizer", () => {
  it("produces all 7 piece types within the first 7 calls", () => {
    const bag: TetrominoType[] = [];
    const state = { bag: [] as TetrominoType[] };

    for (let i = 0; i < 7; i++) {
      const result = randomPiece(state);
      bag.push(result.type);
      state.bag = result.bag;
    }

    const unique = new Set(bag);
    expect(unique.size).toBe(7);
    for (const type of ALL_TYPES) {
      expect(unique.has(type)).toBe(true);
    }
  });

  it("starts a new bag after 7 pieces", () => {
    const state = { bag: [] as TetrominoType[] };
    const firstBag: TetrominoType[] = [];

    // Exhaust first bag
    for (let i = 0; i < 7; i++) {
      const result = randomPiece(state);
      firstBag.push(result.type);
      state.bag = result.bag;
    }

    // Second bag should also produce all 7
    const secondBag: TetrominoType[] = [];
    for (let i = 0; i < 7; i++) {
      const result = randomPiece(state);
      secondBag.push(result.type);
      state.bag = result.bag;
    }

    const unique = new Set(secondBag);
    expect(unique.size).toBe(7);
  });

  it("only produces valid TetrominoType values", () => {
    const state = { bag: [] as TetrominoType[] };

    for (let i = 0; i < 28; i++) {
      // 4 full bags
      const result = randomPiece(state);
      expect(ALL_TYPES).toContain(result.type);
      state.bag = result.bag;
    }
  });

  it("returns a Piece object with valid properties", () => {
    const state = { bag: [] as TetrominoType[] };
    const result = randomPiece(state);

    expect(result.type).toBeDefined();
    expect(ALL_TYPES).toContain(result.type);
    expect(result.bag).toBeDefined();
    expect(Array.isArray(result.bag)).toBe(true);
  });

  it("does not repeat the same piece 3 times in a row across bags", () => {
    const state = { bag: [] as TetrominoType[] };
    const history: TetrominoType[] = [];

    for (let i = 0; i < 21; i++) {
      const result = randomPiece(state);
      history.push(result.type);
      state.bag = result.bag;
    }

    // In a proper 7-bag system, no piece can appear 3 times in a row
    for (let i = 2; i < history.length; i++) {
      const threeInRow =
        history[i] === history[i - 1] && history[i - 1] === history[i - 2];
      expect(threeInRow).toBe(false);
    }
  });
});
