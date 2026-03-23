import { describe, it, expect } from "vitest";
import { BOARD_ROWS, BOARD_COLS } from "../../constants/game.js";
import { createBoard } from "../board.js";
import { createPiece } from "../piece.js";
import { movePiece, hardDrop } from "../movement.js";
import { checkCollision } from "../collision.js";

describe("movePiece", () => {
  it("moves piece left on an empty board", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const startX = piece.x;
    const moved = movePiece(board, piece, "left");
    expect(moved).not.toBeNull();
    expect(moved!.x).toBe(startX - 1);
    expect(moved!.y).toBe(piece.y);
  });

  it("moves piece right on an empty board", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const startX = piece.x;
    const moved = movePiece(board, piece, "right");
    expect(moved).not.toBeNull();
    expect(moved!.x).toBe(startX + 1);
    expect(moved!.y).toBe(piece.y);
  });

  it("moves piece down on an empty board", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const startY = piece.y;
    const moved = movePiece(board, piece, "down");
    expect(moved).not.toBeNull();
    expect(moved!.y).toBe(startY + 1);
    expect(moved!.x).toBe(piece.x);
  });

  it("returns null when moving left is blocked by the wall", () => {
    const board = createBoard();
    const piece = { ...createPiece("T"), x: 0 };
    // For T-piece at x=0, moving left would put it at x=-1
    const moved = movePiece(board, piece, "left");
    expect(moved).toBeNull();
  });

  it("returns null when moving right is blocked by the wall", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const shapeWidth = piece.shape[0].length;
    // Place piece flush against the right wall
    const rightEdge = { ...piece, x: BOARD_COLS - shapeWidth };
    const moved = movePiece(board, rightEdge, "right");
    expect(moved).toBeNull();
  });

  it("returns null when moving down is blocked by the floor", () => {
    const board = createBoard();
    const piece = createPiece("O");
    const shapeHeight = piece.shape.length;
    const floorPiece = { ...piece, x: 4, y: BOARD_ROWS - shapeHeight };
    const moved = movePiece(board, floorPiece, "down");
    expect(moved).toBeNull();
  });

  it("returns null when moving down is blocked by existing blocks", () => {
    const board = createBoard();
    // Fill row 15 completely
    for (let c = 0; c < BOARD_COLS; c++) {
      board[15][c] = "#ff0000";
    }
    const piece = createPiece("O");
    const shapeHeight = piece.shape.length;
    // Place piece just above the filled row
    const aboveBlocks = { ...piece, x: 4, y: 15 - shapeHeight };
    const moved = movePiece(board, aboveBlocks, "down");
    expect(moved).toBeNull();
  });

  it("does not mutate the original piece", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const origX = piece.x;
    const origY = piece.y;
    movePiece(board, piece, "left");
    expect(piece.x).toBe(origX);
    expect(piece.y).toBe(origY);
  });
});

describe("hardDrop", () => {
  it("drops piece to the lowest valid position on an empty board", () => {
    const board = createBoard();
    const piece = createPiece("O");
    const dropped = hardDrop(board, piece);
    const shapeHeight = dropped.shape.length;
    expect(dropped.y + shapeHeight).toBe(BOARD_ROWS);
  });

  it("drops piece to just above existing blocks", () => {
    const board = createBoard();
    // Fill bottom 2 rows
    for (let r = BOARD_ROWS - 2; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        board[r][c] = "#ff0000";
      }
    }
    const piece = { ...createPiece("O"), x: 4, y: 0 };
    const dropped = hardDrop(board, piece);
    const shapeHeight = dropped.shape.length;
    // Should land just above the filled rows
    expect(dropped.y + shapeHeight).toBe(BOARD_ROWS - 2);
  });

  it("hard drop result does not collide with the board", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const dropped = hardDrop(board, piece);
    expect(checkCollision(board, dropped)).toBe(false);
  });

  it("one more row down from hard drop position would collide", () => {
    const board = createBoard();
    const piece = createPiece("T");
    const dropped = hardDrop(board, piece);
    const oneBelow = { ...dropped, y: dropped.y + 1 };
    expect(checkCollision(board, oneBelow)).toBe(true);
  });
});
