// Security configuration — central source of truth for all security constants

export const SecurityConfig = {
  jwt: {
    secret: process.env.JWT_SECRET || 'tetris-dev-secret-change-in-production',
    expiresIn: '24h',
    issuer: 'tetris-server',
  },

  rateLimit: {
    gameActions: { max: 30, windowMs: 1000 },       // 30 actions/sec
    api: { max: 100, windowMs: 60_000 },              // 100 req/min
    chat: { max: 5, windowMs: 10_000 },               // 5 msgs/10s
  },

  antiCheat: {
    maxMoveRateMs: 50,           // min ms between moves (20 moves/sec hard cap)
    maxScorePerLine: 1200,       // max score from a single line clear (Tetris + combo)
    suspiciousThreshold: 3,      // flag after N violations
  },

  validation: {
    username: { minLength: 3, maxLength: 20 },
    roomName: { minLength: 3, maxLength: 30 },
    chatMessage: { maxLength: 200 },
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
} as const;

export type SecurityConfigType = typeof SecurityConfig;
