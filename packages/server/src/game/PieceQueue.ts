/**
 * 7-bag randomizer for Tetris piece generation.
 * Ensures each piece type appears exactly once per bag of 7.
 */
import type { Piece, TetrominoType, ShapeMatrix, PieceDefinition } from "@tetris/shared";
import { BOARD_COLS, PIECE_COLORS } from "@tetris/shared";

const TETROMINO_SHAPES: Record<TetrominoType, ShapeMatrix[]> = {
  I: [
    [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
    [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
    [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
  ],
  O: [
    [[1,1],[1,1]],
    [[1,1],[1,1]],
    [[1,1],[1,1]],
    [[1,1],[1,1]],
  ],
  T: [
    [[0,1,0],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,1],[0,1,0]],
    [[0,1,0],[1,1,0],[0,1,0]],
  ],
  S: [
    [[0,1,1],[1,1,0],[0,0,0]],
    [[0,1,0],[0,1,1],[0,0,1]],
    [[0,0,0],[0,1,1],[1,1,0]],
    [[1,0,0],[1,1,0],[0,1,0]],
  ],
  Z: [
    [[1,1,0],[0,1,1],[0,0,0]],
    [[0,0,1],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,0],[0,1,1]],
    [[0,1,0],[1,1,0],[1,0,0]],
  ],
  J: [
    [[1,0,0],[1,1,1],[0,0,0]],
    [[0,1,1],[0,1,0],[0,1,0]],
    [[0,0,0],[1,1,1],[0,0,1]],
    [[0,1,0],[0,1,0],[1,1,0]],
  ],
  L: [
    [[0,0,1],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,0],[0,1,1]],
    [[0,0,0],[1,1,1],[1,0,0]],
    [[1,1,0],[0,1,0],[0,1,0]],
  ],
};

const ALL_TYPES: TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];

export const PIECE_DEFINITIONS: Record<TetrominoType, PieceDefinition> = {} as any;
for (const t of ALL_TYPES) {
  PIECE_DEFINITIONS[t] = {
    type: t,
    rotations: TETROMINO_SHAPES[t],
    color: PIECE_COLORS[t],
  };
}

function shuffleBag(): TetrominoType[] {
  const bag = [...ALL_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export class PieceQueue {
  private queue: TetrominoType[] = [];

  constructor() {
    this.refill();
    this.refill();
  }

  private refill(): void {
    this.queue.push(...shuffleBag());
  }

  next(): Piece {
    if (this.queue.length < 7) this.refill();
    const type = this.queue.shift()!;
    return spawnPiece(type);
  }

  peek(): Piece {
    if (this.queue.length < 7) this.refill();
    return spawnPiece(this.queue[0]);
  }
}

export function spawnPiece(type: TetrominoType): Piece {
  const shape = TETROMINO_SHAPES[type][0];
  return {
    type,
    rotation: 0,
    shape,
    x: Math.floor((BOARD_COLS - shape[0].length) / 2),
    y: 0,
  };
}

export function rotatePiece(piece: Piece, direction: "cw" | "ccw"): Piece {
  const rotations = TETROMINO_SHAPES[piece.type];
  const newRotation =
    direction === "cw"
      ? (piece.rotation + 1) % 4
      : (piece.rotation + 3) % 4;
  return {
    ...piece,
    rotation: newRotation,
    shape: rotations[newRotation],
  };
}
