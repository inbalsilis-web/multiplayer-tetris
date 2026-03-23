/**
 * Tetris game engine — pure functions shared between client and server.
 */

export { createBoard, lockPiece } from "./board.js";
export { clearLines } from "./lineClearing.js";
export { checkCollision } from "./collision.js";
export { movePiece, hardDrop, getGhostY } from "./movement.js";
export { rotatePiece } from "./rotation.js";
export {
  createPiece,
  getPieceColor,
  getRotationShape,
  getWallKicks,
  TETROMINO_DEFINITIONS,
  PIECE_DEFINITIONS,
} from "./piece.js";
export { calculateScore } from "./scoring.js";
export type { ScoreState } from "./scoring.js";
export { createBag, randomPiece } from "./randomizer.js";
export type { BagState } from "./randomizer.js";
export { holdPiece } from "./hold.js";
export type { HoldResult } from "./hold.js";
