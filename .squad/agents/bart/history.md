# Bart — History

## Core Context
- Frontend Dev on a multiplayer Tetris web app
- User: Inbal
- Owns: Game UI, Tetris rendering, Canvas, animations, components
- Team: Burns (Lead), Bart (Frontend), Lisa (Backend), Nelson (Tester), Moe (Security)

## Session Summary (2026-03-22T14-35Z)
✅ **Core game engine + Canvas UI complete**
- Shared engine (8 modules, SRS wall kicks, pure functions) fully implements game logic
- Canvas renderer (30px cells, ghost pieces, bevel shading) at 60fps
- React GameBoard component with keyboard controls (all standard Tetris inputs)
- All 74 unit tests passing (written pre-build by Nelson)
- Single-player Tetris fully playable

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
- **Core game engine built (2026-03-22):** Pure-function game engine in packages/shared/src/engine/ — board, collision, movement, rotation, scoring, randomizer, piece definitions with SRS wall kicks
- **Engine file layout:**
  - engine/piece.ts — SRS tetromino definitions (TETROMINO_DEFINITIONS), wall kick tables, createPiece
  - engine/board.ts — createBoard, lockPiece
  - engine/lineClearing.ts — clearLines
  - engine/collision.ts — checkCollision(board, piece)
  - engine/movement.ts — movePiece(board, piece, dir), hardDrop(board, piece), getGhostY
  - engine/rotation.ts — rotatePiece(board, piece, dir) with SRS wall kicks
  - engine/scoring.ts — calculateScore(lines, state) → ScoreState object
  - engine/randomizer.ts — 7-bag randomPiece({bag}) → {type, bag}
  - engine/hold.ts — holdPiece(board, currentPiece, heldType) → HoldResult with collision detection
- **API convention:** Board-first arg order (board, piece) — aligned with Nelson's test suite (81 tests all pass)
- **Canvas renderer:** packages/client/src/game/GameRenderer.ts — CELL_SIZE=30px, bevel-style cells, ghost piece, next/hold previews
- **GameBoard component:** packages/client/src/components/GameBoard.tsx — React component with requestAnimationFrame render loop + gravity tick, keyboard controls, score/level/lines display, game over overlay
- **Keyboard mapping:** ←→ move, ↑ rotate CW, Z rotate CCW, ↓ soft drop (+1pt), Space hard drop (+2pt/row), C hold
- **Styling:** Dark neon aesthetic in App.css, responsive layout with sidebars for score/hold/next
- **Hold piece fix (2026-03-22):** Hold was inlined in GameBoard with no collision check on swap and a canHold race with spawnNext. Fixed by creating shared engine/hold.ts, adding collision detection for swap, and explicitly overriding canHold after spawnNext. 7 new tests added.

## Team Status
- **Lisa:** Server-authoritative GameEngine + multiplayer backend complete. Ready for Socket.io integration.
- **Nelson:** 74 tests passing (all suites). Engine API fully validated.
- **Moe:** Security foundation (auth, rate limiting, anti-cheat) ready for integration.
- **Burns:** Project structure & tech stack established (monorepo, npm workspaces, sql.js).

## Next Focus
- Integrate Socket.io events from Lisa's backend
- Test multiplayer gameplay (Nelson)
- Client-side auth token handling
