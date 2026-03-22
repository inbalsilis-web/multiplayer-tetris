---
name: "project-conventions"
description: "Core conventions and patterns for the Multiplayer Tetris codebase"
domain: "project-conventions"
confidence: "high"
source: "burn-project-setup"
---

## Context

Multiplayer Tetris web app — npm workspaces monorepo with three packages.

## Patterns

### Monorepo Layout
- `packages/shared/` — Types and constants shared by client and server
- `packages/client/` — React + Vite frontend (port 3000)
- `packages/server/` — Express + Socket.io backend (port 3001)
- Root `package.json` orchestrates all workspaces

### Type-Safe Socket Events
All real-time events are defined in `@tetris/shared` as typed interfaces:
- `ClientToServerEvents` — what the client sends
- `ServerToClientEvents` — what the server sends
- Event naming: `namespace:action` (e.g., `game:move`, `room:create`)

### Error Handling
- Server: Express middleware catches errors, returns JSON `{ error: string }`
- Socket.io: Server emits `error` event with message string
- Client: Handle errors via Socket.io error event listener

### Testing
- Test framework: TBD (Vitest recommended — works with Vite)
- Test location: `__tests__/` or `*.test.ts` co-located with source
- Run command: TBD

### Code Style
- Linter: ESLint 9 flat config (`eslint.config.js`)
- Formatter: Prettier (`.prettierrc` — double quotes, semicolons, trailing commas)
- Naming: camelCase for variables/functions, PascalCase for types/components
- Unused variables: warn (args prefixed with `_` are allowed)

### File Structure
```
packages/shared/src/
  types/          — TypeScript interfaces (game.ts, player.ts, piece.ts, board.ts)
  constants/      — Game constants (board size, scoring, tick rates)
  index.ts        — Barrel export

packages/client/src/
  main.tsx        — React entry point
  App.tsx         — Root component
  App.css         — Global styles

packages/server/src/
  index.ts        — Express + Socket.io entry point
```

### Dev Workflow
```bash
npm run dev:client    # Start Vite dev server (port 3000)
npm run dev:server    # Start Express server with tsx watch (port 3001)
npm run typecheck     # Typecheck all workspaces
npm run lint          # ESLint all packages
npm run format        # Prettier format all packages
```

## Anti-Patterns
- **Don't use project references** — npm workspaces resolve shared package directly to source. Project references add build-order complexity with no benefit here.
- **Don't use better-sqlite3** — Requires native C++ compilation. Use sql.js (WASM) instead.
- **Don't duplicate types** — All shared types live in `@tetris/shared`. Never redefine game state types in client or server.
