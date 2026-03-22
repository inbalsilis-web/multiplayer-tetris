/**
 * Tetris board type definitions.
 */

/** Each cell is either null (empty) or a color string */
export type Cell = string | null;

/** The board is a 2D grid of cells, indexed [row][col] */
export type Board = Cell[][];

export interface BoardDimensions {
  rows: number;
  cols: number;
}
