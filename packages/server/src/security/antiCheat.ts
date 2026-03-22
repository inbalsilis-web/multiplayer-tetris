// Anti-cheat basics — flag suspicious behavior, don't block yet

import { SecurityConfig } from './config.js';

interface PlayerMoveTracker {
  lastMoveTime: number;
  violations: number;
  scores: number[];
}

const playerTrackers = new Map<string, PlayerMoveTracker>();

function getTracker(playerId: string): PlayerMoveTracker {
  let tracker = playerTrackers.get(playerId);
  if (!tracker) {
    tracker = { lastMoveTime: 0, violations: 0, scores: [] };
    playerTrackers.set(playerId, tracker);
  }
  return tracker;
}

/**
 * Validate that a player isn't sending moves faster than humanly possible.
 * Returns true if the move rate is legitimate.
 */
export function validateMoveRate(playerId: string): { valid: boolean; suspicious: boolean } {
  const tracker = getTracker(playerId);
  const now = Date.now();
  const elapsed = now - tracker.lastMoveTime;

  if (tracker.lastMoveTime === 0) {
    tracker.lastMoveTime = now;
    return { valid: true, suspicious: false };
  }

  tracker.lastMoveTime = now;

  if (elapsed < SecurityConfig.antiCheat.maxMoveRateMs) {
    tracker.violations++;
    const suspicious = tracker.violations >= SecurityConfig.antiCheat.suspiciousThreshold;
    if (suspicious) {
      console.warn(
        `[Anti-Cheat] Player ${playerId} flagged: ${tracker.violations} rapid-move violations (last move ${elapsed}ms ago)`
      );
    }
    return { valid: true, suspicious };
  }

  return { valid: true, suspicious: false };
}

/**
 * Validate that a score progression makes sense given lines cleared.
 * In standard Tetris scoring: 1 line=100, 2=300, 3=500, 4(Tetris)=800, with level multipliers.
 */
export function validateScoreProgression(
  playerId: string,
  score: number,
  linesCleared: number
): { valid: boolean; suspicious: boolean } {
  const tracker = getTracker(playerId);
  const maxPossible = linesCleared * SecurityConfig.antiCheat.maxScorePerLine;

  if (score > maxPossible && linesCleared > 0) {
    tracker.violations++;
    const suspicious = tracker.violations >= SecurityConfig.antiCheat.suspiciousThreshold;
    if (suspicious) {
      console.warn(
        `[Anti-Cheat] Player ${playerId} flagged: score ${score} exceeds max possible ${maxPossible} for ${linesCleared} lines`
      );
    }
    return { valid: false, suspicious };
  }

  tracker.scores.push(score);
  return { valid: true, suspicious: false };
}

/**
 * Reset tracking for a player (e.g., on disconnect or new game).
 */
export function resetPlayerTracker(playerId: string): void {
  playerTrackers.delete(playerId);
}

/**
 * Get violation count for a player.
 */
export function getViolationCount(playerId: string): number {
  return playerTrackers.get(playerId)?.violations ?? 0;
}
