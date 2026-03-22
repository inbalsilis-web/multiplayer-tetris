# Moe — History

## Core Context
- Security Engineer on a multiplayer Tetris web app
- User: Inbal
- Owns: Auth, security, anti-cheat, input validation, rate limiting
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

## Learnings
- **Monorepo structure (2026-03-22):** Burns set up npm workspaces with 3 packages: @tetris/shared, @tetris/client, @tetris/server
- **Stack baseline:** React 19 + Vite 6 (frontend), Express 4 + Socket.io 4.8 (backend), sql.js (database), TypeScript 5.7
- **Socket.io security:** Typed events in @tetris/shared ensure client can't send invalid payloads; server must validate all Socket.io messages
- **Database:** sql.js is pure WASM — no external database server, so no network security concerns in dev. Production will likely migrate to PostgreSQL with proper auth
- **Key security concerns:**
  - Input validation on all Socket.io events (game moves, room creation, chat messages)
  - Rate limiting on Express routes (auth, leaderboard, health)
  - Auth for leaderboard submissions (prevent spoofing)
  - Anti-cheat logic: validate game state transitions on server, don't trust client moves
  - Socket.io session binding (prevent player A from controlling player B's game)
- **Key paths:**
  - Root: package.json, tsconfig.json, eslint.config.js
  - Server: packages/server/src/ (where auth, validation, and rate limiting live)
  - Shared: packages/shared/src/types/ (Socket.io event definitions)
- **Dev ready:** npm run dev:server (:3001), npm run typecheck