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
- All developers can npm install from root; packages are linked via workspaces
- Parallel dev: npm run dev:client and npm run dev:server simultaneously
- Type safety across Socket.io events
- Ready to migrate database to PostgreSQL in production if needed

**See also:** .squad/orchestration-log/2026-03-22T13-53-burns.md

---

### [2026-03-22] Core Game Engine Architecture — Bart
**Status:** Accepted

**Summary:**
Built the shared game engine (packages/shared/src/engine/) as pure functions so both client and server can use the same logic.

**Key Decisions:**
1. **SRS (Super Rotation System)** — Full wall kick tables for all 7 tetrominoes, matching the official Tetris guideline
2. **Board-first API** — All functions take (board, piece, ...) arg order for consistency
3. **Immutable returns** — Engine functions never mutate inputs; they return new objects
4. **ScoreState pattern** — calculateScore() takes and returns a {score, level, linesCleared} state object (level auto-advances via LINES_PER_LEVEL)
5. **7-bag randomizer** — randomPiece({bag}) returns {type, bag} (type only, not full Piece — caller creates the Piece)
6. **Canvas rendering** — 30px cells, bevel shading, ghost piece projection. Render loop is requestAnimationFrame (60fps), gravity tick is separate timer based on level speed

**Consequences:**
- Server (Lisa) can import the same engine functions for authoritative game state
- All 74 of Nelson's pre-written tests pass
- Client is playable as single-player Tetris right now
- Multiplayer Socket.io integration can be layered on top without changing the engine

**See also:** .squad/orchestration-log/2026-03-22T14-35-bart.md

---

### [2026-03-22] Server-Authoritative Game Engine Architecture — Lisa
**Status:** Accepted

**Summary:**
Built the core multiplayer game engine using a server-authoritative model. All game logic (collision, gravity, scoring, line clears, garbage) runs on the server. Clients send input events; server broadcasts full GameState at 50ms intervals (20 ticks/sec).

**Key Design Decisions:**
1. **Server-authoritative, no client prediction** — Simplifies anti-cheat and state consistency. May add client-side prediction later if latency is an issue.
2. **In-memory rooms (Map)** — No database persistence for active game rooms. Fast, simple, sufficient for single-server. Would need Redis/shared store for horizontal scaling.
3. **7-bag randomizer per player** — Each player gets independent piece sequences. Standard Tetris fairness guarantee (every 7 pieces contains all types exactly once).
4. **Garbage lines** — Clearing 2+ lines sends (n-1) garbage lines to all opponents. Garbage has a random single-column gap. This is the standard competitive Tetris mechanic.
5. **Wall kicks** — Simple horizontal offset check (0, ±1, ±2). Not full SRS wall kick tables — can upgrade later if needed.
6. **Score persistence** — sql.js writes scores after game over. Leaderboard served via REST. In-memory DB (no file persistence) — acceptable for MVP, easy to add file backup later.

**Files Created/Modified:**
- packages/server/src/rooms/RoomManager.ts (new)
- packages/server/src/game/GameEngine.ts (new)
- packages/server/src/game/PieceQueue.ts (new)
- packages/server/src/db/database.ts (new)
- packages/server/src/index.ts (rewritten)

**Impact on Team:**
- **Bart (Frontend):** WebSocket event contracts unchanged (same typed events). GameState broadcasts include boards, currentPieces, nextPieces, playerStates per player. Connect with ?username=X query param.
- **Moe (Security):** Auth middleware can wrap the socket connection handler. Rate limiting should target game:move/rotate events. Anti-cheat can validate server-side PlayerGameState.
- **Nelson (Tester):** GameEngine and RoomManager are unit-testable classes with no IO dependencies (inject callbacks).

**See also:** .squad/orchestration-log/2026-03-22T14-35-lisa.md

---

### [2026-03-22] Test Infrastructure Setup — Nelson
**Status:** Accepted

**Author:** Nelson (Tester)

**Decision:**
- **Test framework:** Vitest (installed at root as devDependency)
- **Config:** vitest.config.ts at root with @tetris/shared path alias
- **Scripts:** npm test (single run), npm run test:watch (watch mode)
- **Test location:** packages/shared/src/engine/__tests__/*.test.ts

**Expected Engine API (contract for Bart):**
Tests expect these exports from packages/shared/src/engine/:
- board.ts → createBoard(): Board
- piece.ts → createPiece(type): Piece, TETROMINO_DEFINITIONS: Record<TetrominoType, PieceDefinition>
- collision.ts → checkCollision(board, piece): boolean
- movement.ts → movePiece(board, piece, direction): Piece | null, hardDrop(board, piece): Piece
- rotation.ts → rotatePiece(board, piece, 'cw'|'ccw'): Piece | null
- lineClearing.ts → clearLines(board): { board: Board, linesCleared: number }
- scoring.ts → calculateScore(lines, state): { score, level, linesCleared }
- randomizer.ts → randomPiece(state): { type, bag }

**Impact:**
- Bart should follow these function signatures or tests will need adjustment
- movePiece returns null on blocked moves (not the original piece)
- rotatePiece returns null when rotation is blocked
- clearLines returns a new board (immutable pattern)

**See also:** .squad/orchestration-log/2026-03-22T14-35-nelson.md

---

### [2026-03-22] Security Foundation Setup — Moe
**Status:** Accepted

**Author:** Moe (Security Engineer)

**Decision:**
Set up the security foundation in packages/server/src/security/ with 7 modules: auth, validation, rate limiting, middleware, anti-cheat, and centralized config.

**Key Choices:**
1. **JWT for auth** — Using jsonwebtoken with configurable secret (env var JWT_SECRET). Tokens include username, sessionId, and isGuest flag. 24h expiry.
2. **Guest-first auth** — No passwords for MVP. Socket connections without a token auto-receive a Guest_XXXX identity. This keeps the barrier to play zero while still giving every socket a trackable identity.
3. **Rate limits** — Three tiers: game actions (30/s per socket), API (100/min per IP), chat (5 msgs/10s per socket). Sliding window implementation in memory.
4. **Anti-cheat: flag-only mode** — Move rate and score progression checks log warnings but don't block players yet. This avoids false positives while game logic is still evolving.
5. **Helmet for HTTP headers** — Standard security headers (CSP, X-Frame-Options, etc.) via helmet.js.

**Integration Notes for Team:**
- **Lisa:** Import middleware from ../security/index.js:
  - app.use(helmetMiddleware) — security headers
  - app.use(apiRateLimitMiddleware) — rate limiting on API routes
  - io.use(socketAuthMiddleware) — socket authentication
  - authMiddleware — for protected Express routes (e.g., leaderboard submission)
  - Use validateRoomName(), validateChatMessage() in socket handlers
- **Bart:** Send JWT token in Socket.io handshake auth: { auth: { token } }
- **Nelson:** Test rate limiters and validation functions

**Files Created:**
- packages/server/src/security/config.ts
- packages/server/src/security/auth.ts
- packages/server/src/security/validation.ts
- packages/server/src/security/rateLimiter.ts
- packages/server/src/security/middleware.ts
- packages/server/src/security/antiCheat.ts
- packages/server/src/security/index.ts

**See also:** .squad/orchestration-log/2026-03-22T14-35-moe.md

---

## Archived Decisions
(None yet)

---

## Governance
- All meaningful changes require team consensus
- Document architectural decisions here
- Keep history focused on work, decisions focused on direction
