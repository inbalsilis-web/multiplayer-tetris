/**
 * GameBoard — the core Tetris game component.
 * Manages game state, game loop, keyboard input, and canvas rendering.
 */

import { useRef, useEffect, useCallback, useState } from "react";
import type { Board, Piece, TetrominoType } from "@tetris/shared";
import {
  BASE_TICK_MS,
  LEVEL_SPEED_FACTOR,
  createBoard,
  createPiece,
  lockPiece,
  clearLines,
  movePiece,
  rotatePiece,
  hardDrop,
  checkCollision,
  calculateScore,
  createBag,
  randomPiece,
  holdPiece as engineHoldPiece,
} from "@tetris/shared";
import type { ScoreState } from "@tetris/shared";
import {
  renderBoard,
  renderPiece,
  renderGhostPiece,
  renderPreview,
  BOARD_WIDTH,
  BOARD_HEIGHT,
} from "../game/GameRenderer";

interface GameState {
  board: Board;
  currentPiece: Piece | null;
  nextPiece: Piece | null;
  heldPiece: TetrominoType | null;
  canHold: boolean;
  bag: TetrominoType[];
  scoreState: ScoreState;
  gameOver: boolean;
  started: boolean;
}

const PREVIEW_SIZE = 100;

function getTickMs(level: number): number {
  return BASE_TICK_MS * Math.pow(LEVEL_SPEED_FACTOR, level - 1);
}

function initState(): GameState {
  const bag1 = createBag();
  const { type: firstType, bag: bag2 } = randomPiece({ bag: bag1 });
  const { type: secondType, bag: bag3 } = randomPiece({ bag: bag2 });
  return {
    board: createBoard(),
    currentPiece: createPiece(firstType),
    nextPiece: createPiece(secondType),
    heldPiece: null,
    canHold: true,
    bag: bag3,
    scoreState: { score: 0, level: 1, linesCleared: 0 },
    gameOver: false,
    started: false,
  };
}

export function GameBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nextCanvasRef = useRef<HTMLCanvasElement>(null);
  const holdCanvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameState>(initState());
  const tickTimerRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const [displayState, setDisplayState] = useState({
    score: 0,
    level: 1,
    linesCleared: 0,
    gameOver: false,
    started: false,
  });

  /** Spawn next piece; returns false if game over */
  const spawnNext = useCallback((): boolean => {
    const g = gameRef.current;
    const piece = g.nextPiece!;
    const { type: nextType, bag } = randomPiece({ bag: g.bag });
    g.nextPiece = createPiece(nextType);
    g.bag = bag;
    g.canHold = true;

    if (checkCollision(g.board, piece)) {
      g.gameOver = true;
      g.currentPiece = null;
      syncDisplay();
      return false;
    }

    g.currentPiece = piece;
    return true;
  }, []);

  /** Sync React display state from game ref */
  const syncDisplay = useCallback(() => {
    const g = gameRef.current;
    setDisplayState({
      score: g.scoreState.score,
      level: g.scoreState.level,
      linesCleared: g.scoreState.linesCleared,
      gameOver: g.gameOver,
      started: g.started,
    });
  }, []);

  /** Lock the current piece and handle line clears */
  const lockAndClear = useCallback(() => {
    const g = gameRef.current;
    if (!g.currentPiece) return;

    g.board = lockPiece(g.currentPiece, g.board);
    const { board: clearedBoard, linesCleared: lines } = clearLines(g.board);
    g.board = clearedBoard;

    if (lines > 0) {
      g.scoreState = calculateScore(lines, g.scoreState);
    }

    g.currentPiece = null;
    spawnNext();
    syncDisplay();
  }, [spawnNext, syncDisplay]);

  /** Gravity tick — move piece down or lock it */
  const tick = useCallback(() => {
    const g = gameRef.current;
    if (g.gameOver || !g.currentPiece || !g.started) return;

    const moved = movePiece(g.board, g.currentPiece, "down");
    if (moved) {
      g.currentPiece = moved;
    } else {
      lockAndClear();
    }
  }, [lockAndClear]);

  /** Render loop (runs at 60fps via requestAnimationFrame) */
  const render = useCallback(() => {
    const g = gameRef.current;
    const canvas = canvasRef.current;
    const nextCanvas = nextCanvasRef.current;
    const holdCanvas = holdCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Main board
    renderBoard(ctx, g.board);
    if (g.currentPiece) {
      renderGhostPiece(ctx, g.currentPiece, g.board);
      renderPiece(ctx, g.currentPiece);
    }

    // Next piece preview
    if (nextCanvas) {
      const nctx = nextCanvas.getContext("2d");
      if (nctx) {
        renderPreview(nctx, g.nextPiece?.type ?? null, PREVIEW_SIZE, PREVIEW_SIZE);
      }
    }

    // Hold piece preview
    if (holdCanvas) {
      const hctx = holdCanvas.getContext("2d");
      if (hctx) {
        renderPreview(hctx, g.heldPiece, PREVIEW_SIZE, PREVIEW_SIZE);
      }
    }

    rafRef.current = requestAnimationFrame(render);
  }, []);

  /** Game loop with variable tick rate */
  const gameLoop = useCallback(
    (timestamp: number) => {
      const g = gameRef.current;
      if (g.gameOver || !g.started) return;

      const elapsed = timestamp - lastTickRef.current;
      const tickMs = getTickMs(g.scoreState.level);

      if (elapsed >= tickMs) {
        tick();
        lastTickRef.current = timestamp;
      }

      tickTimerRef.current = requestAnimationFrame(gameLoop);
    },
    [tick]
  );

  /** Start or restart the game */
  const startGame = useCallback(() => {
    gameRef.current = initState();
    gameRef.current.started = true;
    lastTickRef.current = performance.now();
    syncDisplay();

    // Start game loop
    cancelAnimationFrame(tickTimerRef.current);
    tickTimerRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop, syncDisplay]);

  /** Handle hold piece — uses shared engine function for collision-safe swap */
  const holdPiece = useCallback(() => {
    const g = gameRef.current;
    if (!g.canHold || !g.currentPiece) return;

    const result = engineHoldPiece(g.board, g.currentPiece, g.heldPiece);

    g.heldPiece = result.heldType;
    g.canHold = false;

    if (result.collision) {
      // Swapped piece can't fit on the board — game over
      g.gameOver = true;
      g.currentPiece = null;
      syncDisplay();
      return;
    }

    if (result.needsSpawn) {
      // First hold — spawn next piece from queue
      spawnNext();
      // spawnNext resets canHold to true; override it back to false
      g.canHold = false;
    } else {
      // Swap — use the piece returned by engine
      g.currentPiece = result.currentPiece;
    }
  }, [spawnNext, syncDisplay]);

  /** Keyboard handler */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (g.gameOver || !g.currentPiece || !g.started) return;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          {
            const moved = movePiece(g.board, g.currentPiece!, "left");
            if (moved) g.currentPiece = moved;
          }
          break;
        case "ArrowRight":
          e.preventDefault();
          {
            const moved = movePiece(g.board, g.currentPiece!, "right");
            if (moved) g.currentPiece = moved;
          }
          break;
        case "ArrowDown":
          e.preventDefault();
          {
            const moved = movePiece(g.board, g.currentPiece!, "down");
            if (moved) {
              g.currentPiece = moved;
              g.scoreState = { ...g.scoreState, score: g.scoreState.score + 1 };
              syncDisplay();
            }
          }
          break;
        case "ArrowUp":
          e.preventDefault();
          {
            const rotated = rotatePiece(g.board, g.currentPiece!, "cw");
            if (rotated) g.currentPiece = rotated;
          }
          break;
        case "z":
        case "Z":
          e.preventDefault();
          {
            const rotated = rotatePiece(g.board, g.currentPiece!, "ccw");
            if (rotated) g.currentPiece = rotated;
          }
          break;
        case " ":
          e.preventDefault();
          {
            const dropped = hardDrop(g.board, g.currentPiece!);
            const dropDistance = dropped.y - g.currentPiece!.y;
            g.currentPiece = dropped;
            g.scoreState = { ...g.scoreState, score: g.scoreState.score + dropDistance * 2 };
            lockAndClear();
          }
          break;
        case "c":
        case "C":
          e.preventDefault();
          holdPiece();
          break;
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lockAndClear, holdPiece, syncDisplay]);

  /** Start render loop */
  useEffect(() => {
    rafRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(tickTimerRef.current);
    };
  }, [render]);

  return (
    <div className="game-container">
      <div className="game-sidebar game-sidebar-left">
        <div className="info-panel">
          <h3>HOLD</h3>
          <canvas
            ref={holdCanvasRef}
            width={PREVIEW_SIZE}
            height={PREVIEW_SIZE}
            className="preview-canvas"
          />
        </div>
        <div className="info-panel">
          <h3>SCORE</h3>
          <p className="stat-value">{displayState.score.toLocaleString()}</p>
        </div>
        <div className="info-panel">
          <h3>LEVEL</h3>
          <p className="stat-value">{displayState.level}</p>
        </div>
        <div className="info-panel">
          <h3>LINES</h3>
          <p className="stat-value">{displayState.linesCleared}</p>
        </div>
      </div>

      <div className="game-board-wrapper">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          className="game-canvas"
        />
        {!displayState.started && !displayState.gameOver && (
          <div className="game-overlay">
            <h2>TETRIS</h2>
            <button className="start-btn" onClick={startGame}>
              START GAME
            </button>
            <div className="controls-hint">
              <p>← → Move &nbsp;|&nbsp; ↑ Rotate CW</p>
              <p>Z Rotate CCW &nbsp;|&nbsp; ↓ Soft Drop</p>
              <p>Space Hard Drop &nbsp;|&nbsp; C Hold</p>
            </div>
          </div>
        )}
        {displayState.gameOver && (
          <div className="game-overlay game-over-overlay">
            <h2>GAME OVER</h2>
            <p className="final-score">Score: {displayState.score.toLocaleString()}</p>
            <button className="start-btn" onClick={startGame}>
              PLAY AGAIN
            </button>
          </div>
        )}
      </div>

      <div className="game-sidebar game-sidebar-right">
        <div className="info-panel">
          <h3>NEXT</h3>
          <canvas
            ref={nextCanvasRef}
            width={PREVIEW_SIZE}
            height={PREVIEW_SIZE}
            className="preview-canvas"
          />
        </div>
      </div>
    </div>
  );
}
