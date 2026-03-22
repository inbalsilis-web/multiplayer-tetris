/**
 * Core game state and room type definitions.
 */

import type { Board } from "./board.js";
import type { Piece } from "./piece.js";
import type { Player, PlayerGameState } from "./player.js";

export type GameStatus = "waiting" | "countdown" | "playing" | "paused" | "finished";

export interface GameRoom {
  id: string;
  name: string;
  hostId: string;
  players: Player[];
  status: GameStatus;
  maxPlayers: number;
  createdAt: string;
}

export interface GameState {
  roomId: string;
  status: GameStatus;
  /** Per-player board states (keyed by playerId) */
  boards: Record<string, Board>;
  /** Per-player current pieces */
  currentPieces: Record<string, Piece>;
  /** Per-player next pieces */
  nextPieces: Record<string, Piece>;
  /** Per-player game stats */
  playerStates: Record<string, PlayerGameState>;
  /** Server tick number for sync */
  tick: number;
}

/** Events the client sends to the server */
export interface ClientToServerEvents {
  "game:move": (direction: "left" | "right" | "down") => void;
  "game:rotate": (direction: "cw" | "ccw") => void;
  "game:hardDrop": () => void;
  "game:hold": () => void;
  "room:create": (name: string, callback: (room: GameRoom) => void) => void;
  "room:join": (roomId: string, callback: (room: GameRoom | null) => void) => void;
  "room:leave": () => void;
  "room:start": () => void;
  "chat:message": (message: string) => void;
}

/** Events the server sends to the client */
export interface ServerToClientEvents {
  "game:state": (state: GameState) => void;
  "game:over": (winnerId: string, finalScores: PlayerGameState[]) => void;
  "game:countdown": (seconds: number) => void;
  "room:updated": (room: GameRoom) => void;
  "room:playerJoined": (player: Player) => void;
  "room:playerLeft": (playerId: string) => void;
  "chat:message": (playerId: string, username: string, message: string) => void;
  "error": (message: string) => void;
}
