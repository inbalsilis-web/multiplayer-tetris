import { BOARD_ROWS, BOARD_COLS } from "@tetris/shared";
import "./App.css";

export function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🎮 Multiplayer Tetris</h1>
        <p>
          Board: {BOARD_COLS}×{BOARD_ROWS} — Real-time multiplayer coming soon!
        </p>
      </header>
      <main className="app-main">
        <div className="placeholder-board">
          <p>Game canvas will render here</p>
        </div>
        <aside className="placeholder-sidebar">
          <h2>Leaderboard</h2>
          <p>Top scores will appear here</p>
          <h2>Chat</h2>
          <p>Community chat will appear here</p>
        </aside>
      </main>
    </div>
  );
}
