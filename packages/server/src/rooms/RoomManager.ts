/**
 * In-memory room manager for multiplayer game lobbies.
 */
import type { GameRoom, Player } from "@tetris/shared";
import { MAX_PLAYERS_PER_ROOM } from "@tetris/shared";

const PLAYER_COLORS = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f"];

export class RoomManager {
  private rooms = new Map<string, GameRoom>();
  /** playerId → roomId for fast lookup */
  private playerRoomIndex = new Map<string, string>();

  createRoom(name: string, hostId: string, hostUsername: string): GameRoom {
    // Prevent hosting multiple rooms
    const existing = this.playerRoomIndex.get(hostId);
    if (existing) {
      throw new Error("Already in a room. Leave first.");
    }

    const host: Player = {
      id: hostId,
      username: hostUsername,
      color: PLAYER_COLORS[0],
      connected: true,
    };

    const room: GameRoom = {
      id: crypto.randomUUID(),
      name,
      hostId,
      players: [host],
      status: "waiting",
      maxPlayers: MAX_PLAYERS_PER_ROOM,
      createdAt: new Date().toISOString(),
    };

    this.rooms.set(room.id, room);
    this.playerRoomIndex.set(hostId, room.id);
    return room;
  }

  joinRoom(roomId: string, playerId: string, username: string): GameRoom {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error("Room not found.");
    if (room.status !== "waiting") throw new Error("Game already in progress.");
    if (room.players.length >= room.maxPlayers) throw new Error("Room is full.");
    if (this.playerRoomIndex.has(playerId)) {
      throw new Error("Already in a room. Leave first.");
    }

    const player: Player = {
      id: playerId,
      username,
      color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
      connected: true,
    };

    room.players.push(player);
    this.playerRoomIndex.set(playerId, roomId);
    return room;
  }

  leaveRoom(playerId: string): { room: GameRoom; removed: Player; newHost?: Player } | null {
    const roomId = this.playerRoomIndex.get(playerId);
    if (!roomId) return null;

    const room = this.rooms.get(roomId);
    if (!room) return null;

    const idx = room.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const [removed] = room.players.splice(idx, 1);
    this.playerRoomIndex.delete(playerId);

    // If room is now empty, delete it
    if (room.players.length === 0) {
      this.rooms.delete(roomId);
      return { room, removed };
    }

    // Host migration: promote next player
    let newHost: Player | undefined;
    if (room.hostId === playerId) {
      newHost = room.players[0];
      room.hostId = newHost.id;
    }

    return { room, removed, newHost };
  }

  getRoom(roomId: string): GameRoom | undefined {
    return this.rooms.get(roomId);
  }

  getRoomByPlayerId(playerId: string): GameRoom | undefined {
    const roomId = this.playerRoomIndex.get(playerId);
    return roomId ? this.rooms.get(roomId) : undefined;
  }

  listRooms(): GameRoom[] {
    return Array.from(this.rooms.values()).filter((r) => r.status === "waiting");
  }

  setRoomStatus(roomId: string, status: GameRoom["status"]): void {
    const room = this.rooms.get(roomId);
    if (room) room.status = status;
  }

  markPlayerDisconnected(playerId: string): GameRoom | undefined {
    const room = this.getRoomByPlayerId(playerId);
    if (!room) return undefined;
    const player = room.players.find((p) => p.id === playerId);
    if (player) player.connected = false;
    return room;
  }

  markPlayerConnected(playerId: string): void {
    const room = this.getRoomByPlayerId(playerId);
    if (!room) return;
    const player = room.players.find((p) => p.id === playerId);
    if (player) player.connected = true;
  }

  deleteRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;
    for (const p of room.players) {
      this.playerRoomIndex.delete(p.id);
    }
    this.rooms.delete(roomId);
  }
}
