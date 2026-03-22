# Bart — History

## Core Context
- Frontend Dev on a multiplayer Tetris web app
- User: Inbal
- Owns: Game UI, Tetris rendering, Canvas, animations, components
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

## Learnings
- **Monorepo structure (2026-03-22):** Burns set up npm workspaces with 3 packages: @tetris/shared, @tetris/client, @tetris/server
- **Frontend stack:** React 19 + Vite 6 + TypeScript 5.7. Vite runs on port 3000 with proxy to server at :3001
- **Canvas rendering:** HTML5 Canvas for Tetris game (not React DOM — performance critical for 60fps)
- **Socket.io-client:** Real-time multiplayer events from @tetris/shared types
- **Shared types contract:** @tetris/shared/src/types/ defines game.ts, player.ts, piece.ts, board.ts; @tetris/shared/src/constants/ has game.ts
- **Key paths:**
  - Root: package.json, tsconfig.json, eslint.config.js, .prettierrc
  - Client: packages/client/src/ (Vite config, React app, Canvas component)
  - Shared: packages/shared/src/types/ and constants/
- **Dev ready:** npm run dev:client, npm run typecheck