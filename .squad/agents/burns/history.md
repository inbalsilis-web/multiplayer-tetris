# Burns — History

## Core Context
- Lead on a multiplayer Tetris web app with leaderboard and community
- User: Inbal
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)
- Universe: The Simpsons

## Learnings
- **Monorepo**: npm workspaces with 3 packages: `@tetris/shared`, `@tetris/client`, `@tetris/server`
- **Stack decided**: React 19 + Vite 6 + TypeScript 5.7 (client), Express 4 + Socket.io 4.8 + tsx (server), sql.js for SQLite (pure WASM, no native deps)
- **Database pivot**: `better-sqlite3` requires Visual Studio C++ build tools (node-gyp). Switched to `sql.js` which is pure WASM — works on any machine without native compilation. Same SQLite API.
- **TypeScript config**: Don't use project references for workspace packages — npm workspaces resolve `@tetris/shared` directly to source (`"main": "./src/index.ts"`). Simpler and avoids build-order issues.
- **Shared types contract**: All Socket.io events typed via `ClientToServerEvents` / `ServerToClientEvents` interfaces in shared package. This is the client-server interface contract.
- **Key paths**:
  - Root: `package.json`, `tsconfig.json`, `eslint.config.js`, `.prettierrc`
  - Client: `packages/client/` (Vite on port 3000, proxies `/api` and `/socket.io` to server)
  - Server: `packages/server/` (Express + Socket.io on port 3001)
  - Shared types: `packages/shared/src/types/` (game.ts, player.ts, piece.ts, board.ts)
  - Game constants: `packages/shared/src/constants/game.ts`
- **Dev commands**: `npm run dev:client`, `npm run dev:server`, `npm run typecheck`
- **Vite proxy**: Client dev server proxies `/api/*` and `/socket.io` to localhost:3001 — no CORS issues in dev
