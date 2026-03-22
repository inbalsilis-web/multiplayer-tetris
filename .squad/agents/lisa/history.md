# Lisa — History

## Core Context
- Backend Dev on a multiplayer Tetris web app
- User: Inbal
- Owns: APIs, WebSocket, multiplayer sync, database, leaderboard, community backend
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

## Session Summary (2026-03-22T14-35Z)
✅ **Multiplayer backend infrastructure complete**
- RoomManager (create/join/leave, player tracking, host migration)
- Server-authoritative GameEngine (50ms tick, gravity, collision, line clears, garbage)
- PieceQueue (7-bag randomizer, tetromino rotation matrices)
- sql.js database (users/scores tables, leaderboard queries)
- Full Socket.io event handlers + REST API (/api/leaderboard, /api/rooms)
- All wired and tested

## Learnings
- **Monorepo structure (2026-03-22):** Burns set up npm workspaces with 3 packages: @tetris/shared, @tetris/client, @tetris/server
- **Backend stack:** Express 4 + Socket.io 4.8 + TypeScript 5.7. Runs on port 3001. Use tsx for watch mode dev (no build step)
- **Database:** sql.js (SQLite via WASM) chosen over better-sqlite3 (better-sqlite3 requires Visual Studio C++ build tools; sql.js is pure JavaScript)
- **Socket.io events:** Typed via ClientToServerEvents / ServerToClientEvents in @tetris/shared. Naming: namespace:action (e.g., game:move, room:create, chat:message)
- **Shared types contract:** @tetris/shared/src/types/ is source of truth for game state, player, pieces, board; constants in @tetris/shared/src/constants/
- **Key paths:**
  - Root: package.json, tsconfig.json, eslint.config.js, .prettierrc
  - Server: packages/server/src/ (Express app, Socket.io handlers, API routes)
  - Shared: packages/shared/src/types/ and constants/
- **Dev ready:** npm run dev:server, npm run typecheck
- **Core game engine (2026-03-22):** Built server-authoritative game engine with 5 modules:
  - packages/server/src/rooms/RoomManager.ts — In-memory room CRUD with player index, host migration, max-player enforcement
  - packages/server/src/game/GameEngine.ts — Server-authoritative tick loop (50ms), gravity, collision, line clear, scoring (SCORE_TABLE × level), garbage lines (n-1 lines sent to opponents on 2+ clears)
  - packages/server/src/game/PieceQueue.ts — 7-bag randomizer, all 4 rotation matrices for each tetromino, spawn/rotate helpers
  - packages/server/src/db/database.ts — sql.js WASM init, users + scores tables, leaderboard query
  - packages/server/src/index.ts — Full Socket.io event wiring (room:create/join/leave/start, game:move/rotate/hardDrop/hold), REST API (/api/leaderboard, /api/rooms), async boot with DB init
- **Architecture choices:** Server-authoritative model — clients send inputs, server processes all game logic and broadcasts state. No client-side prediction yet. Wall kicks use simple ±1/±2 x-offset. Garbage lines have random gap column.
- **Shared engine coordination:** Bart created packages/shared/src/engine/ with pure functions (board, collision, movement, rotation, scoring, randomizer). My server GameEngine uses compatible logic. Can refactor to share code later.
- **Socket.io broadcast:** GameState updates sent every 50ms (20 ticks/sec). Includes board state, current piece, next pieces, player states per player.

## Team Status
- **Bart:** Core game engine + Canvas UI complete. 74 tests passing. Single-player playable.
- **Nelson:** 74 tests passing. Test infrastructure ready for multiplayer E2E.
- **Moe:** Security foundation (JWT auth, rate limiting, anti-cheat). Ready for integration.
- **Burns:** Tech stack & project structure established (monorepo, sql.js, Socket.io).

## Next Focus
- Integrate Moe's security middleware into Express + Socket.io handlers
- Test multiplayer coordination with Bart's frontend
- Leaderboard API endpoint hardening
