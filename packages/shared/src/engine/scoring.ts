/**
 * Score and level calculation.
 */

import { SCORE_TABLE, LINES_PER_LEVEL } from "../constants/game.js";

export interface ScoreState {
  score: number;
  level: number;
  linesCleared: number;
}

/** Calculate new score/level/lines after clearing lines */
export function calculateScore(linesCleared: number, state: ScoreState): ScoreState {
  if (linesCleared <= 0) return { ...state };

  const baseScore = SCORE_TABLE[linesCleared] ?? linesCleared * 100;
  const newScore = state.score + baseScore * state.level;
  const newLines = state.linesCleared + linesCleared;
  const newLevel = Math.floor(newLines / LINES_PER_LEVEL) + 1;

  return {
    score: newScore,
    level: newLevel,
    linesCleared: newLines,
  };
}
