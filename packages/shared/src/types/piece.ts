/**
 * Tetris piece (tetromino) type definitions.
 */

export type TetrominoType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

/** A 2D shape matrix: 1 = filled cell, 0 = empty */
export type ShapeMatrix = number[][];

export interface Piece {
  type: TetrominoType;
  /** Current rotation state (0–3, each = 90° clockwise) */
  rotation: number;
  /** Shape matrix for current rotation */
  shape: ShapeMatrix;
  /** Column position (top-left of bounding box) */
  x: number;
  /** Row position (top-left of bounding box) */
  y: number;
}

export interface PieceDefinition {
  type: TetrominoType;
  /** All 4 rotation matrices */
  rotations: ShapeMatrix[];
  color: string;
}
