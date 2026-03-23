/**
 * SRS (Super Rotation System) piece definitions.
 * All 7 tetrominoes with their 4 rotation states.
 */

import type { TetrominoType, PieceDefinition, Piece, ShapeMatrix } from "../types/piece.js";
import { PIECE_COLORS, BOARD_COLS } from "../constants/game.js";

/** SRS rotation matrices for all 7 tetrominoes */
export const TETROMINO_DEFINITIONS: Record<TetrominoType, PieceDefinition> = {
  I: {
    type: "I",
    color: PIECE_COLORS.I,
    rotations: [
      [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      [
        [0, 0, 1, 0],
        [0, 0, 1, 0],
        [0, 0, 1, 0],
        [0, 0, 1, 0],
      ],
      [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
      ],
      [
        [0, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 0, 0],
        [0, 1, 0, 0],
      ],
    ],
  },
  O: {
    type: "O",
    color: PIECE_COLORS.O,
    rotations: [
      [
        [1, 1],
        [1, 1],
      ],
      [
        [1, 1],
        [1, 1],
      ],
      [
        [1, 1],
        [1, 1],
      ],
      [
        [1, 1],
        [1, 1],
      ],
    ],
  },
  T: {
    type: "T",
    color: PIECE_COLORS.T,
    rotations: [
      [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0],
      ],
      [
        [0, 1, 0],
        [0, 1, 1],
        [0, 1, 0],
      ],
      [
        [0, 0, 0],
        [1, 1, 1],
        [0, 1, 0],
      ],
      [
        [0, 1, 0],
        [1, 1, 0],
        [0, 1, 0],
      ],
    ],
  },
  S: {
    type: "S",
    color: PIECE_COLORS.S,
    rotations: [
      [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
      ],
      [
        [0, 1, 0],
        [0, 1, 1],
        [0, 0, 1],
      ],
      [
        [0, 0, 0],
        [0, 1, 1],
        [1, 1, 0],
      ],
      [
        [1, 0, 0],
        [1, 1, 0],
        [0, 1, 0],
      ],
    ],
  },
  Z: {
    type: "Z",
    color: PIECE_COLORS.Z,
    rotations: [
      [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0],
      ],
      [
        [0, 0, 1],
        [0, 1, 1],
        [0, 1, 0],
      ],
      [
        [0, 0, 0],
        [1, 1, 0],
        [0, 1, 1],
      ],
      [
        [0, 1, 0],
        [1, 1, 0],
        [1, 0, 0],
      ],
    ],
  },
  J: {
    type: "J",
    color: PIECE_COLORS.J,
    rotations: [
      [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ],
      [
        [0, 1, 1],
        [0, 1, 0],
        [0, 1, 0],
      ],
      [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 1],
      ],
      [
        [0, 1, 0],
        [0, 1, 0],
        [1, 1, 0],
      ],
    ],
  },
  L: {
    type: "L",
    color: PIECE_COLORS.L,
    rotations: [
      [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0],
      ],
      [
        [0, 1, 0],
        [0, 1, 0],
        [0, 1, 1],
      ],
      [
        [0, 0, 0],
        [1, 1, 1],
        [1, 0, 0],
      ],
      [
        [1, 1, 0],
        [0, 1, 0],
        [0, 1, 0],
      ],
    ],
  },
};

/** Alias for backward compatibility */
export const PIECE_DEFINITIONS = TETROMINO_DEFINITIONS;

/** SRS wall kick offsets (screen coordinates: +x=right, +y=down) */
type WallKickKey = `${number}_${number}`;
type WallKickTable = Record<WallKickKey, [number, number][]>;

const JLSTZ_WALL_KICKS: WallKickTable = {
  "0_1": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "1_0": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  "1_2": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  "2_1": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "2_3": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "3_2": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "3_0": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "0_3": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
};

const I_WALL_KICKS: WallKickTable = {
  "0_1": [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
  "1_0": [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
  "1_2": [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
  "2_1": [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  "2_3": [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
  "3_2": [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
  "3_0": [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
  "0_3": [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
};

/** Get wall kick offsets for a rotation transition */
export function getWallKicks(
  type: TetrominoType,
  fromRotation: number,
  toRotation: number
): [number, number][] {
  if (type === "O") return [[0, 0]];
  const key: WallKickKey = `${fromRotation}_${toRotation}`;
  const table = type === "I" ? I_WALL_KICKS : JLSTZ_WALL_KICKS;
  return table[key] || [[0, 0]];
}

/** Create a piece at spawn position */
export function createPiece(type: TetrominoType): Piece {
  const def = TETROMINO_DEFINITIONS[type];
  const shape = def.rotations[0];
  const cols = shape[0].length;
  return {
    type,
    rotation: 0,
    shape,
    x: Math.floor((BOARD_COLS - cols) / 2),
    y: 0,
  };
}

/** Get the color for a tetromino type */
export function getPieceColor(type: TetrominoType): string {
  return TETROMINO_DEFINITIONS[type].color;
}

/** Get the shape for a specific rotation */
export function getRotationShape(type: TetrominoType, rotation: number): ShapeMatrix {
  return TETROMINO_DEFINITIONS[type].rotations[rotation];
}
