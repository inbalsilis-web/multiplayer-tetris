/**
 * SQLite database using sql.js (WASM-based, no native deps).
 * Manages users and scores tables.
 */
import initSqlJs, { type Database } from "sql.js";

let db: Database | null = null;

export async function initDatabase(): Promise<Database> {
  if (db) return db;

  const SQL = await initSqlJs();
  db = new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      score INTEGER NOT NULL,
      level INTEGER NOT NULL,
      lines INTEGER NOT NULL,
      played_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  db.run(`CREATE INDEX IF NOT EXISTS idx_scores_score ON scores(score DESC);`);

  console.log("📦 Database initialized (sql.js in-memory)");
  return db;
}

export function getDb(): Database {
  if (!db) throw new Error("Database not initialized. Call initDatabase() first.");
  return db;
}

export function ensureUser(id: string, username: string): void {
  const existing = getDb().exec("SELECT id FROM users WHERE id = ?", [id]);
  if (existing.length === 0 || existing[0].values.length === 0) {
    getDb().run("INSERT OR IGNORE INTO users (id, username) VALUES (?, ?)", [id, username]);
  }
}

export function saveScore(
  userId: string,
  username: string,
  score: number,
  level: number,
  lines: number
): void {
  ensureUser(userId, username);
  getDb().run(
    "INSERT INTO scores (user_id, username, score, level, lines) VALUES (?, ?, ?, ?, ?)",
    [userId, username, score, level, lines]
  );
}

export interface LeaderboardRow {
  rank: number;
  username: string;
  score: number;
  level: number;
  linesCleared: number;
  playedAt: string;
}

export function getLeaderboard(limit = 50): LeaderboardRow[] {
  const results = getDb().exec(
    `SELECT username, score, level, lines, played_at
     FROM scores
     ORDER BY score DESC
     LIMIT ?`,
    [limit]
  );

  if (results.length === 0) return [];

  return results[0].values.map((row, i) => ({
    rank: i + 1,
    username: row[0] as string,
    score: row[1] as number,
    level: row[2] as number,
    linesCleared: row[3] as number,
    playedAt: row[4] as string,
  }));
}
