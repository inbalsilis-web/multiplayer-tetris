// Types
export type {
  TetrominoType,
  ShapeMatrix,
  Piece,
  PieceDefinition,
} from "./types/piece.js";

export type { Cell, Board, BoardDimensions } from "./types/board.js";

export type {
  Player,
  PlayerGameState,
  LeaderboardEntry,
} from "./types/player.js";

export type {
  GameStatus,
  GameRoom,
  GameState,
  ClientToServerEvents,
  ServerToClientEvents,
} from "./types/game.js";

// Engine
export {
  createBoard,
  lockPiece,
  clearLines,
  checkCollision,
  movePiece,
  rotatePiece,
  hardDrop,
  getGhostY,
  createPiece,
  getPieceColor,
  getRotationShape,
  getWallKicks,
  TETROMINO_DEFINITIONS,
  PIECE_DEFINITIONS,
  calculateScore,
  createBag,
  randomPiece,
  holdPiece,
} from "./engine/index.js";

export type { ScoreState, BagState, HoldResult } from "./engine/index.js";

// Constants
export {
  BOARD_ROWS,
  BOARD_COLS,
  MAX_PLAYERS_PER_ROOM,
  BASE_TICK_MS,
  LEVEL_SPEED_FACTOR,
  LINES_PER_LEVEL,
  SCORE_TABLE,
  PIECE_COLORS,
  COUNTDOWN_SECONDS,
  SERVER_TICK_RATE_MS,
} from "./constants/game.js";
