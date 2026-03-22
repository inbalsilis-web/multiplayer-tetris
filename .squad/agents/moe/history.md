# Moe — History

## Core Context
- Security Engineer on a multiplayer Tetris web app
- User: Inbal
- Owns: Auth, security, anti-cheat, input validation, rate limiting
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

## Session Summary (2026-03-22T14-35Z)
✅ **Security foundation complete**
- 7-file security module (packages/server/src/security/)
- JWT auth with guest mode (no passwords for MVP)
- 3-tier rate limiters (game 30/s, API 100/min, chat 5/10s)
- Input validation (username, room, chat, game actions) with XSS sanitization
- Anti-cheat baseline (move rate + score progression checks, flag-only mode)
- Helmet security headers (CSP, X-Frame-Options, etc.)
- All dependencies added (jsonwebtoken, helmet, @types/jsonwebtoken)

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
- **Security foundation (2026-03-22):** Created 7 files in packages/server/src/security/:
  - config.ts — Centralized security constants (JWT, rate limits, anti-cheat thresholds)
  - auth.ts — JWT generation/verification via jsonwebtoken, guest mode with auto-generated usernames
  - validation.ts — Input validators for username, room name, chat messages, game actions; XSS sanitization
  - rateLimiter.ts — Sliding window rate limiters: game actions (30/s), API (100/min), chat (5/10s)
  - middleware.ts — Helmet headers, Express auth + rate limit middleware, Socket.io auth middleware
  - antiCheat.ts — Move rate validation, score progression checks, violation tracking (log-only for now)
  - index.ts — Barrel export for clean imports
- **Dependencies added:** jsonwebtoken, helmet, @types/jsonwebtoken
- **Integration points:** Lisa can import from ../security/index.js to plug middleware into Express app (helmetMiddleware, apiRateLimitMiddleware) and Socket.io (socketAuthMiddleware)
- **Guest auth flow:** Socket connections without a token auto-get a Guest_XXXX identity via socketAuthMiddleware
- **Anti-cheat strategy:** Flag-only mode (console.warn) — don't block players yet until game logic stabilizes
- **JWT config:** Uses env var JWT_SECRET or dev fallback; tokens expire in 24h

## Team Status
- **Bart:** Core engine + Canvas UI complete. 74 tests passing. Single-player playable.
- **Lisa:** Multiplayer backend complete (RoomManager, GameEngine, database, APIs). Ready for security integration.
- **Nelson:** 74 tests passing. Test infrastructure ready for security validation.
- **Burns:** Tech stack & project structure established (monorepo, npm workspaces, sql.js).

## Next Focus
- Integrate security middleware into Lisa's Express app and Socket.io handlers
- Test rate limiters under load (Nelson)
- Refine anti-cheat thresholds based on gameplay data
- Production auth strategy (OAuth, password hashing if moving beyond guest mode)
