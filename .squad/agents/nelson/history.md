# Nelson — History

## Core Context
- Tester on a multiplayer Tetris web app
- User: Inbal
- Owns: Unit tests, integration tests, E2E tests, QA, edge cases
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

## Learnings
- **Monorepo structure (2026-03-22):** Burns set up npm workspaces with 3 packages: @tetris/shared, @tetris/client, @tetris/server
- **Stack baseline:** React 19 + Vite 6 (frontend), Express 4 + Socket.io 4.8 (backend), sql.js (database), TypeScript 5.7
- **Test targets:** Client (Canvas game logic, UI components), Server (Socket.io events, API endpoints, database operations), Shared (type validation)
- **Shared contract:** All Socket.io events and types defined in @tetris/shared/src/types/ — test that client/server implementations match
- **Dev commands:** npm run typecheck validates all packages; npm run dev:client (:3000) and npm run dev:server (:3001) for manual testing
- **Zero native deps:** sql.js is pure WASM, so tests run consistently across any environment (no node-gyp issues)
- **Key paths:**
  - Root: package.json (workspaces), tsconfig.json
  - Client: packages/client/src/ (test Canvas rendering, React components)
  - Server: packages/server/src/ (test Express routes, Socket.io handlers)
  - Shared: packages/shared/src/types/ (test type definitions)