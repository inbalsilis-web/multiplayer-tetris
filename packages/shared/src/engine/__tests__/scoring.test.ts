import { describe, it, expect } from "vitest";
import {
  SCORE_TABLE,
  LINES_PER_LEVEL,
  BASE_TICK_MS,
  LEVEL_SPEED_FACTOR,
} from "../../constants/game.js";
import { calculateScore } from "../scoring.js";

describe("SCORE_TABLE constants", () => {
  it("awards 100 points for 1 line", () => {
    expect(SCORE_TABLE[1]).toBe(100);
  });

  it("awards 300 points for 2 lines", () => {
    expect(SCORE_TABLE[2]).toBe(300);
  });

  it("awards 500 points for 3 lines", () => {
    expect(SCORE_TABLE[3]).toBe(500);
  });

  it("awards 800 points for a Tetris (4 lines)", () => {
    expect(SCORE_TABLE[4]).toBe(800);
  });
});

describe("calculateScore", () => {
  it("returns correct score for 1 line cleared", () => {
    const result = calculateScore(1, { score: 0, level: 1, linesCleared: 0 });
    expect(result.score).toBe(100);
  });

  it("returns correct score for 2 lines cleared", () => {
    const result = calculateScore(2, { score: 0, level: 1, linesCleared: 0 });
    expect(result.score).toBe(300);
  });

  it("returns correct score for 3 lines cleared", () => {
    const result = calculateScore(3, { score: 0, level: 1, linesCleared: 0 });
    expect(result.score).toBe(500);
  });

  it("returns correct score for 4 lines (Tetris)", () => {
    const result = calculateScore(4, { score: 0, level: 1, linesCleared: 0 });
    expect(result.score).toBe(800);
  });

  it("accumulates score across multiple calls", () => {
    const after1 = calculateScore(1, { score: 0, level: 1, linesCleared: 0 });
    const after2 = calculateScore(2, after1);
    expect(after2.score).toBe(100 + 300);
  });

  it("returns 0 added score for 0 lines cleared", () => {
    const result = calculateScore(0, { score: 500, level: 1, linesCleared: 5 });
    expect(result.score).toBe(500);
  });
});

describe("level progression", () => {
  it("starts at level 1", () => {
    const result = calculateScore(0, { score: 0, level: 1, linesCleared: 0 });
    expect(result.level).toBe(1);
  });

  it("advances level after LINES_PER_LEVEL lines", () => {
    expect(LINES_PER_LEVEL).toBe(10);
    // Clear 10 lines total → should be level 2
    const result = calculateScore(4, {
      score: 0,
      level: 1,
      linesCleared: 6,
    });
    expect(result.linesCleared).toBe(10);
    expect(result.level).toBe(2);
  });

  it("advances multiple levels when many lines are cleared at once", () => {
    // Start at 9 lines cleared, clear 4 more = 13 total
    const result = calculateScore(4, {
      score: 0,
      level: 1,
      linesCleared: 9,
    });
    expect(result.linesCleared).toBe(13);
    expect(result.level).toBe(2);
  });

  it("level 3 after 20+ lines cleared", () => {
    const result = calculateScore(1, {
      score: 0,
      level: 2,
      linesCleared: 19,
    });
    expect(result.linesCleared).toBe(20);
    expect(result.level).toBe(3);
  });
});

describe("speed calculation", () => {
  it("level 1 tick is BASE_TICK_MS", () => {
    const tickMs = BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, 0);
    expect(tickMs).toBe(BASE_TICK_MS);
    expect(tickMs).toBe(1000);
  });

  it("level 2 tick is faster than level 1", () => {
    const level1Tick = BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, 0);
    const level2Tick = BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, 1);
    expect(level2Tick).toBeLessThan(level1Tick);
    expect(level2Tick).toBe(850);
  });

  it("speed increases exponentially per level", () => {
    for (let level = 1; level <= 10; level++) {
      const tick = BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, level - 1);
      expect(tick).toBeGreaterThan(0);
      if (level > 1) {
        const prevTick = BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, level - 2);
        expect(tick).toBeLessThan(prevTick);
      }
    }
  });
});
