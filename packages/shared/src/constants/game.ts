/**
 * Shared game constants — used by both client and server.
 */

export const BOARD_ROWS = 20;
export const BOARD_COLS = 10;

export const MAX_PLAYERS_PER_ROOM = 4;

/** Milliseconds per tick at level 1 */
export const BASE_TICK_MS = 1000;

/** How much faster each level gets (multiplier) */
export const LEVEL_SPEED_FACTOR = 0.85;

/** Lines needed to advance one level */
export const LINES_PER_LEVEL = 10;

/** Scoring: points per number of lines cleared simultaneously */
export const SCORE_TABLE: Record<number, number> = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

/** Tetromino colors */
export const PIECE_COLORS: Record<string, string> = {
  I: "#00f0f0",
  O: "#f0f000",
  T: "#a000f0",
  S: "#00f000",
  Z: "#f00000",
  J: "#0000f0",
  L: "#f0a000",
};

/** Countdown seconds before game starts */
export const COUNTDOWN_SECONDS = 3;

/** Server tick rate in ms for broadcasting game state */
export const SERVER_TICK_RATE_MS = 50;
