import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import type { ClientToServerEvents, ServerToClientEvents } from "@tetris/shared";

const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Placeholder: leaderboard endpoint
app.get("/api/leaderboard", (_req, res) => {
  res.json({ entries: [], message: "Leaderboard coming soon" });
});

// HTTP + WebSocket server
const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);
  });

  // Room management placeholders
  socket.on("room:create", (name, callback) => {
    const room = {
      id: crypto.randomUUID(),
      name,
      hostId: socket.id,
      players: [],
      status: "waiting" as const,
      maxPlayers: 4,
      createdAt: new Date().toISOString(),
    };
    callback(room);
  });

  socket.on("room:join", (_roomId, callback) => {
    // TODO: implement room joining logic
    callback(null);
  });

  socket.on("chat:message", (message) => {
    io.emit("chat:message", socket.id, "Anonymous", message);
  });
});

httpServer.listen(PORT, () => {
  console.log(`🎮 Tetris server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
});
