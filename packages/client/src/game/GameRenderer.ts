/**
 * Tetris game canvas renderer.
 * Draws the board, active piece, ghost piece, grid, and next/hold previews.
 */

import type { Board } from "@tetris/shared";
import type { Piece, TetrominoType } from "@tetris/shared";
import { BOARD_ROWS, BOARD_COLS, PIECE_COLORS } from "@tetris/shared";
import { getGhostY, TETROMINO_DEFINITIONS } from "@tetris/shared";

export const CELL_SIZE = 30;
const GRID_LINE_COLOR = "rgba(255, 255, 255, 0.05)";
const GRID_BORDER_COLOR = "rgba(255, 255, 255, 0.12)";
const GHOST_ALPHA = 0.25;
const BOARD_BG = "#0a0a1a";
const PREVIEW_CELL = 20;

export const BOARD_WIDTH = BOARD_COLS * CELL_SIZE;
export const BOARD_HEIGHT = BOARD_ROWS * CELL_SIZE;

/** Draw a single cell with a slight 3D bevel effect */
function drawCell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha = 1
): void {
  ctx.globalAlpha = alpha;

  // Main fill
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

  // Highlight (top-left bevel)
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.fillRect(x + 1, y + 1, size - 2, 2);
  ctx.fillRect(x + 1, y + 1, 2, size - 2);

  // Shadow (bottom-right bevel)
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.fillRect(x + 1, y + size - 3, size - 2, 2);
  ctx.fillRect(x + size - 3, y + 1, 2, size - 2);

  ctx.globalAlpha = 1;
}

/** Render the entire game board */
export function renderBoard(ctx: CanvasRenderingContext2D, board: Board): void {
  // Background
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  // Grid lines
  ctx.strokeStyle = GRID_LINE_COLOR;
  ctx.lineWidth = 1;
  for (let row = 0; row <= BOARD_ROWS; row++) {
    ctx.beginPath();
    ctx.moveTo(0, row * CELL_SIZE);
    ctx.lineTo(BOARD_WIDTH, row * CELL_SIZE);
    ctx.stroke();
  }
  for (let col = 0; col <= BOARD_COLS; col++) {
    ctx.beginPath();
    ctx.moveTo(col * CELL_SIZE, 0);
    ctx.lineTo(col * CELL_SIZE, BOARD_HEIGHT);
    ctx.stroke();
  }

  // Locked cells
  for (let row = 0; row < BOARD_ROWS; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      const cell = board[row][col];
      if (cell) {
        drawCell(ctx, col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, cell);
      }
    }
  }

  // Board border
  ctx.strokeStyle = GRID_BORDER_COLOR;
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
}

/** Render the ghost piece (translucent projection of where piece will land) */
export function renderGhostPiece(
  ctx: CanvasRenderingContext2D,
  piece: Piece,
  board: Board
): void {
  const ghostY = getGhostY(board, piece);
  if (ghostY === piece.y) return; // Already at landing spot

  const color = PIECE_COLORS[piece.type];
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const drawRow = ghostY + row;
        const drawCol = piece.x + col;
        if (drawRow >= 0 && drawRow < BOARD_ROWS) {
          drawCell(ctx, drawCol * CELL_SIZE, drawRow * CELL_SIZE, CELL_SIZE, color, GHOST_ALPHA);
        }
      }
    }
  }
}

/** Render the active piece */
export function renderPiece(ctx: CanvasRenderingContext2D, piece: Piece): void {
  const color = PIECE_COLORS[piece.type];
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const drawRow = piece.y + row;
        const drawCol = piece.x + col;
        if (drawRow >= 0 && drawRow < BOARD_ROWS) {
          drawCell(ctx, drawCol * CELL_SIZE, drawRow * CELL_SIZE, CELL_SIZE, color);
        }
      }
    }
  }
}

/** Render a piece preview (next piece or held piece) onto a small canvas */
export function renderPreview(
  ctx: CanvasRenderingContext2D,
  type: TetrominoType | null,
  width: number,
  height: number
): void {
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, width, height);

  if (!type) {
    ctx.strokeStyle = GRID_BORDER_COLOR;
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, width, height);
    return;
  }

  const def = TETROMINO_DEFINITIONS[type];
  const shape = def.rotations[0];
  const color = def.color;

  // Center the piece in the preview area
  const pieceW = shape[0].length * PREVIEW_CELL;
  const pieceH = shape.length * PREVIEW_CELL;
  const offsetX = (width - pieceW) / 2;
  const offsetY = (height - pieceH) / 2;

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        drawCell(
          ctx,
          offsetX + col * PREVIEW_CELL,
          offsetY + row * PREVIEW_CELL,
          PREVIEW_CELL,
          color
        );
      }
    }
  }

  ctx.strokeStyle = GRID_BORDER_COLOR;
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, width, height);
}
