# Lisa — History

## Core Context
- Backend Dev on a multiplayer Tetris web app
- User: Inbal
- Owns: APIs, WebSocket, multiplayer sync, database, leaderboard, community backend
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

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