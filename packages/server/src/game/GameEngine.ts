/**
 * Server-authoritative game engine for one multiplayer room.
 * Manages boards, pieces, gravity, scoring, and garbage lines.
 */
import type { Board, Cell, GameState, GameStatus, Piece, PlayerGameState } from "@tetris/shared";
import {
  BOARD_ROWS,
  BOARD_COLS,
  BASE_TICK_MS,
  LEVEL_SPEED_FACTOR,
  LINES_PER_LEVEL,
  SCORE_TABLE,
  SERVER_TICK_RATE_MS,
  PIECE_COLORS,
} from "@tetris/shared";
import { PieceQueue, rotatePiece, spawnPiece } from "./PieceQueue.js";

interface PlayerState {
  board: Board;
  currentPiece: Piece;
  nextPiece: Piece;
  heldPiece: Piece | null;
  canHold: boolean;
  queue: PieceQueue;
  gameState: PlayerGameState;
  /** Ticks since last gravity drop */
  gravityAccumulator: number;
}

export type GameEventCallback = {
  onStateUpdate: (state: GameState) => void;
  onGameOver: (winnerId: string, finalScores: PlayerGameState[]) => void;
  onCountdown: (seconds: number) => void;
};

export class GameEngine {
  private players = new Map<string, PlayerState>();
  private status: GameStatus = "waiting";
  private tick = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private roomId: string;
  private callbacks: GameEventCallback;

  constructor(roomId: string, playerIds: string[], callbacks: GameEventCallback) {
    this.roomId = roomId;
    this.callbacks = callbacks;

    for (const pid of playerIds) {
      const queue = new PieceQueue();
      const currentPiece = queue.next();
      const nextPiece = queue.next();

      this.players.set(pid, {
        board: createEmptyBoard(),
        currentPiece,
        nextPiece,
        heldPiece: null,
        canHold: true,
        queue,
        gameState: {
          playerId: pid,
          score: 0,
          level: 1,
          linesCleared: 0,
          isAlive: true,
        },
        gravityAccumulator: 0,
      });
    }
  }

  async startCountdown(): Promise<void> {
    this.status = "countdown";
    for (let s = 3; s >= 1; s--) {
      this.callbacks.onCountdown(s);
      await sleep(1000);
    }
    this.start();
  }

  private start(): void {
    this.status = "playing";
    this.tick = 0;
    this.intervalId = setInterval(() => this.gameTick(), SERVER_TICK_RATE_MS);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = "finished";
  }

  private gameTick(): void {
    this.tick++;

    for (const [pid, ps] of this.players) {
      if (!ps.gameState.isAlive) continue;

      // Gravity: accumulate ticks, drop when threshold reached
      ps.gravityAccumulator += SERVER_TICK_RATE_MS;
      const dropInterval = BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, ps.gameState.level - 1);

      if (ps.gravityAccumulator >= dropInterval) {
        ps.gravityAccumulator = 0;
        this.tryMoveDown(pid);
      }
    }

    // Broadcast state
    this.callbacks.onStateUpdate(this.getState());

    // Check if game is over (≤1 alive in multiplayer, 0 in solo)
    const alive = this.getAlivePlayers();
    const totalPlayers = this.players.size;

    if (totalPlayers === 1 && alive.length === 0) {
      this.endGame();
    } else if (totalPlayers > 1 && alive.length <= 1) {
      this.endGame();
    }
  }

  // --- Player Actions ---

  handleMove(playerId: string, direction: "left" | "right" | "down"): void {
    const ps = this.players.get(playerId);
    if (!ps || !ps.gameState.isAlive || this.status !== "playing") return;

    if (direction === "down") {
      this.tryMoveDown(playerId);
      return;
    }

    const dx = direction === "left" ? -1 : 1;
    const moved = { ...ps.currentPiece, x: ps.currentPiece.x + dx };
    if (!collides(ps.board, moved)) {
      ps.currentPiece = moved;
    }
  }

  handleRotate(playerId: string, direction: "cw" | "ccw"): void {
    const ps = this.players.get(playerId);
    if (!ps || !ps.gameState.isAlive || this.status !== "playing") return;

    const rotated = rotatePiece(ps.currentPiece, direction);
    // Basic wall kick: try original, then ±1x, ±2x
    for (const dx of [0, -1, 1, -2, 2]) {
      const kicked = { ...rotated, x: rotated.x + dx };
      if (!collides(ps.board, kicked)) {
        ps.currentPiece = kicked;
        return;
      }
    }
  }

  handleHardDrop(playerId: string): void {
    const ps = this.players.get(playerId);
    if (!ps || !ps.gameState.isAlive || this.status !== "playing") return;

    // Drop to lowest valid position
    let piece = ps.currentPiece;
    while (!collides(ps.board, { ...piece, y: piece.y + 1 })) {
      piece = { ...piece, y: piece.y + 1 };
    }
    ps.currentPiece = piece;
    this.lockPiece(playerId);
  }

  handleHold(playerId: string): void {
    const ps = this.players.get(playerId);
    if (!ps || !ps.gameState.isAlive || !ps.canHold || this.status !== "playing") return;

    if (ps.heldPiece) {
      const held = spawnPiece(ps.heldPiece.type);
      ps.heldPiece = spawnPiece(ps.currentPiece.type);
      ps.currentPiece = held;
    } else {
      ps.heldPiece = spawnPiece(ps.currentPiece.type);
      ps.currentPiece = ps.nextPiece;
      ps.nextPiece = ps.queue.next();
    }
    ps.canHold = false;
  }

  // --- Internal Logic ---

  private tryMoveDown(playerId: string): void {
    const ps = this.players.get(playerId);
    if (!ps) return;

    const moved = { ...ps.currentPiece, y: ps.currentPiece.y + 1 };
    if (!collides(ps.board, moved)) {
      ps.currentPiece = moved;
    } else {
      this.lockPiece(playerId);
    }
  }

  private lockPiece(playerId: string): void {
    const ps = this.players.get(playerId);
    if (!ps) return;

    // Place piece on board
    placePiece(ps.board, ps.currentPiece);

    // Clear lines
    const linesCleared = clearLines(ps.board);
    if (linesCleared > 0) {
      const points = (SCORE_TABLE[linesCleared] ?? linesCleared * 100) * ps.gameState.level;
      ps.gameState.score += points;
      ps.gameState.linesCleared += linesCleared;
      ps.gameState.level = Math.floor(ps.gameState.linesCleared / LINES_PER_LEVEL) + 1;

      // Garbage lines: send to opponents when clearing 2+ lines
      if (linesCleared >= 2) {
        const garbageCount = linesCleared - 1; // 2→1, 3→2, 4→3
        this.sendGarbage(playerId, garbageCount);
      }
    }

    // Spawn next piece
    ps.currentPiece = ps.nextPiece;
    ps.nextPiece = ps.queue.next();
    ps.canHold = true;

    // Game over check: new piece immediately collides
    if (collides(ps.board, ps.currentPiece)) {
      ps.gameState.isAlive = false;
    }
  }

  private sendGarbage(senderId: string, count: number): void {
    for (const [pid, ps] of this.players) {
      if (pid === senderId || !ps.gameState.isAlive) continue;
      addGarbageLines(ps.board, count);
    }
  }

  private getAlivePlayers(): string[] {
    const alive: string[] = [];
    for (const [pid, ps] of this.players) {
      if (ps.gameState.isAlive) alive.push(pid);
    }
    return alive;
  }

  private endGame(): void {
    this.stop();
    const alive = this.getAlivePlayers();
    const winnerId = alive[0] ?? this.getHighestScorer();
    const finalScores = Array.from(this.players.values()).map((ps) => ps.gameState);
    this.callbacks.onGameOver(winnerId, finalScores);
  }

  private getHighestScorer(): string {
    let best = "";
    let bestScore = -1;
    for (const [pid, ps] of this.players) {
      if (ps.gameState.score > bestScore) {
        bestScore = ps.gameState.score;
        best = pid;
      }
    }
    return best;
  }

  getState(): GameState {
    const boards: Record<string, Board> = {};
    const currentPieces: Record<string, Piece> = {};
    const nextPieces: Record<string, Piece> = {};
    const playerStates: Record<string, PlayerGameState> = {};

    for (const [pid, ps] of this.players) {
      boards[pid] = ps.board;
      currentPieces[pid] = ps.currentPiece;
      nextPieces[pid] = ps.nextPiece;
      playerStates[pid] = ps.gameState;
    }

    return {
      roomId: this.roomId,
      status: this.status,
      boards,
      currentPieces,
      nextPieces,
      playerStates,
      tick: this.tick,
    };
  }

  getStatus(): GameStatus {
    return this.status;
  }

  getPlayerScore(playerId: string): PlayerGameState | undefined {
    return this.players.get(playerId)?.gameState;
  }
}

// --- Board utilities ---

function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => null)
  );
}

function collides(board: Board, piece: Piece): boolean {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue;
      const boardR = piece.y + r;
      const boardC = piece.x + c;
      if (boardR < 0 || boardR >= BOARD_ROWS || boardC < 0 || boardC >= BOARD_COLS) {
        return true;
      }
      if (board[boardR][boardC] !== null) {
        return true;
      }
    }
  }
  return false;
}

function placePiece(board: Board, piece: Piece): void {
  const color = PIECE_COLORS[piece.type];
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue;
      const boardR = piece.y + r;
      const boardC = piece.x + c;
      if (boardR >= 0 && boardR < BOARD_ROWS && boardC >= 0 && boardC < BOARD_COLS) {
        board[boardR][boardC] = color;
      }
    }
  }
}

function clearLines(board: Board): number {
  let cleared = 0;
  for (let r = BOARD_ROWS - 1; r >= 0; r--) {
    if (board[r].every((cell) => cell !== null)) {
      board.splice(r, 1);
      board.unshift(Array.from({ length: BOARD_COLS }, () => null));
      cleared++;
      r++; // Re-check this row since a new row dropped in
    }
  }
  return cleared;
}

function addGarbageLines(board: Board, count: number): void {
  // Random gap column for garbage lines
  const gap = Math.floor(Math.random() * BOARD_COLS);
  for (let i = 0; i < count; i++) {
    board.shift(); // Remove top row
    const garbageLine: Cell[] = Array.from({ length: BOARD_COLS }, (_, c) =>
      c === gap ? null : "#808080"
    );
    board.push(garbageLine);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
