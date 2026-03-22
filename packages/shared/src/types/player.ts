/**
 * Player and leaderboard type definitions.
 */

export interface Player {
  id: string;
  username: string;
  /** Hex color assigned to this player */
  color: string;
  connected: boolean;
}

export interface PlayerGameState {
  playerId: string;
  score: number;
  level: number;
  linesCleared: number;
  isAlive: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  level: number;
  linesCleared: number;
  /** ISO 8601 timestamp */
  playedAt: string;
}
