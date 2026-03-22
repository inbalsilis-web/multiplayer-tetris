# Squad Decisions

## Active Decisions

### [2026-03-22] Project Structure & Tech Stack — Burns

**Status:** Accepted

**Summary:**
- **Monorepo:** npm workspaces with 3 packages (@tetris/shared, @tetris/client, @tetris/server)
- **Frontend:** React 19 + Vite 6 + TypeScript 5.7
- **Backend:** Express 4 + Socket.io 4.8 + tsx
- **Database:** sql.js (SQLite via WASM — pure JavaScript, no native compilation)
- **Socket.io:** Typed events via shared interfaces (ClientToServerEvents, ServerToClientEvents)
- **Dev:** No TypeScript project references; npm workspaces resolve shared package directly to source

**Rationale:**
- sql.js chosen over better-sqlite3 because better-sqlite3 requires Visual Studio C++ build tools (node-gyp). sql.js is pure WASM, works on any machine.
- Monorepo with shared types ensures frontend and backend type contracts stay in sync.
- No native dependencies = zero friction for developer onboarding.

**Consequences:**
- All developers can 
pm install from root; packages are linked via workspaces
- Parallel dev: 
pm run dev:client and 
pm run dev:server simultaneously
- Type safety across Socket.io events
- Ready to migrate database to PostgreSQL in production if needed

**See also:** .squad/orchestration-log/2026-03-22T13-53-burns.md

---

## Archived Decisions

(None yet)

---

## Governance

- All meaningful changes require team consensus
- Document architectural decisions here
- Keep history focused on work, decisions focused on direction