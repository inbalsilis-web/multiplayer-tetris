import "./App.css";
import { GameBoard } from "./components/GameBoard";

export function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>TETRIS</h1>
      </header>
      <main className="app-main">
        <GameBoard />
      </main>
    </div>
  );
}
