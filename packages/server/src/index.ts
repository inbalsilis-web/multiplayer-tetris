import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import type { ClientToServerEvents, ServerToClientEvents } from "@tetris/shared";
import { COUNTDOWN_SECONDS } from "@tetris/shared";
import { RoomManager } from "./rooms/RoomManager.js";
import { GameEngine } from "./game/GameEngine.js";
import { initDatabase, getLeaderboard, saveScore } from "./db/database.js";

const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.use(express.json());

const roomManager = new RoomManager();
const activeGames = new Map<string, GameEngine>();

// Track player metadata (socket doesn't carry username natively)
const playerUsernames = new Map<string, string>();

// ─── REST API ───────────────────────────────────────────

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/api/leaderboard", (_req, res) => {
  try {
    const entries = getLeaderboard(50);
    res.json({ entries });
  } catch {
    res.json({ entries: [] });
  }
});

app.get("/api/rooms", (_req, res) => {
  const rooms = roomManager.listRooms();
  res.json({ rooms });
});

app.post("/api/rooms", (req, res) => {
  const { name, hostId, username } = req.body;
  if (!name || !hostId) {
    res.status(400).json({ error: "name and hostId required" });
    return;
  }
  try {
    const room = roomManager.createRoom(name, hostId, username ?? "Player");
    res.json({ room });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// ─── WebSocket ──────────────────────────────────────────

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`Player connected: ${socket.id}`);

  // Default username; client can set via query params
  const username =
    (socket.handshake.query.username as string) || `Player-${socket.id.slice(0, 4)}`;
  playerUsernames.set(socket.id, username);

  // ─── Room Events ───

  socket.on("room:create", (name, callback) => {
    try {
      const room = roomManager.createRoom(name, socket.id, username);
      socket.join(room.id);
      callback(room);
      console.log(`Room created: ${room.id} by ${username}`);
    } catch (err: any) {
      socket.emit("error", err.message);
      // Still need to call callback per typed contract
      callback({
        id: "",
        name,
        hostId: socket.id,
        players: [],
        status: "waiting",
        maxPlayers: 4,
        createdAt: new Date().toISOString(),
      });
    }
  });

  socket.on("room:join", (roomId, callback) => {
    try {
      const room = roomManager.joinRoom(roomId, socket.id, username);
      socket.join(roomId);
      callback(room);

      // Notify others
      const player = room.players.find((p) => p.id === socket.id)!;
      socket.to(roomId).emit("room:playerJoined", player);
      io.to(roomId).emit("room:updated", room);
      console.log(`${username} joined room ${roomId}`);
    } catch (err: any) {
      socket.emit("error", err.message);
      callback(null);
    }
  });

  socket.on("room:leave", () => {
    handlePlayerLeave(socket.id);
  });

  socket.on("room:start", () => {
    const room = roomManager.getRoomByPlayerId(socket.id);
    if (!room) {
      socket.emit("error", "Not in a room.");
      return;
    }
    if (room.hostId !== socket.id) {
      socket.emit("error", "Only the host can start the game.");
      return;
    }
    if (room.status !== "waiting") {
      socket.emit("error", "Game already started.");
      return;
    }

    startGame(room.id);
  });

  // ─── Game Input Events ───

  socket.on("game:move", (direction) => {
    const room = roomManager.getRoomByPlayerId(socket.id);
    if (!room) return;
    const engine = activeGames.get(room.id);
    engine?.handleMove(socket.id, direction);
  });

  socket.on("game:rotate", (direction) => {
    const room = roomManager.getRoomByPlayerId(socket.id);
    if (!room) return;
    const engine = activeGames.get(room.id);
    engine?.handleRotate(socket.id, direction);
  });

  socket.on("game:hardDrop", () => {
    const room = roomManager.getRoomByPlayerId(socket.id);
    if (!room) return;
    const engine = activeGames.get(room.id);
    engine?.handleHardDrop(socket.id);
  });

  socket.on("game:hold", () => {
    const room = roomManager.getRoomByPlayerId(socket.id);
    if (!room) return;
    const engine = activeGames.get(room.id);
    engine?.handleHold(socket.id);
  });

  // ─── Chat ───

  socket.on("chat:message", (message) => {
    const room = roomManager.getRoomByPlayerId(socket.id);
    const uname = playerUsernames.get(socket.id) ?? "Anonymous";
    if (room) {
      io.to(room.id).emit("chat:message", socket.id, uname, message);
    }
  });

  // ─── Disconnect ───

  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);
    handlePlayerLeave(socket.id);
    playerUsernames.delete(socket.id);
  });
});

// ─── Game Lifecycle ─────────────────────────────────────

function startGame(roomId: string): void {
  const room = roomManager.getRoom(roomId);
  if (!room) return;

  const playerIds = room.players.map((p) => p.id);

  const engine = new GameEngine(roomId, playerIds, {
    onStateUpdate: (state) => {
      io.to(roomId).emit("game:state", state);
    },
    onGameOver: (winnerId, finalScores) => {
      io.to(roomId).emit("game:over", winnerId, finalScores);
      activeGames.delete(roomId);
      roomManager.setRoomStatus(roomId, "finished");

      // Persist scores
      for (const fs of finalScores) {
        const uname = playerUsernames.get(fs.playerId) ?? "Unknown";
        try {
          saveScore(fs.playerId, uname, fs.score, fs.level, fs.linesCleared);
        } catch {
          // Best-effort score saving
        }
      }

      console.log(`Game over in room ${roomId}. Winner: ${winnerId}`);
    },
    onCountdown: (seconds) => {
      io.to(roomId).emit("game:countdown", seconds);
    },
  });

  activeGames.set(roomId, engine);
  roomManager.setRoomStatus(roomId, "countdown");
  io.to(roomId).emit("room:updated", room);

  engine.startCountdown();
}

function handlePlayerLeave(playerId: string): void {
  const result = roomManager.leaveRoom(playerId);
  if (!result) return;

  const { room, removed, newHost } = result;

  // Leave socket.io room
  const socket = io.sockets.sockets.get(playerId);
  if (socket) socket.leave(room.id);

  // Notify remaining players
  io.to(room.id).emit("room:playerLeft", playerId);

  if (room.players.length > 0) {
    io.to(room.id).emit("room:updated", room);
  }

  // If a game is active and only 0-1 players remain, let engine handle it naturally
  // (the game tick will detect ≤1 alive and end the game)

  console.log(`${removed.username} left room ${room.id}${newHost ? ` (new host: ${newHost.username})` : ""}`);
}

// ─── Boot ───────────────────────────────────────────────

async function boot(): Promise<void> {
  try {
    await initDatabase();
  } catch (err) {
    console.warn("⚠️  Database init failed (leaderboard will be unavailable):", err);
  }

  httpServer.listen(PORT, () => {
    console.log(`🎮 Tetris server running on http://localhost:${PORT}`);
    console.log(`   Health:      http://localhost:${PORT}/api/health`);
    console.log(`   Leaderboard: http://localhost:${PORT}/api/leaderboard`);
    console.log(`   Rooms:       http://localhost:${PORT}/api/rooms`);
  });
}

boot();
