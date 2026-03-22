// Security module barrel export

export { SecurityConfig } from './config.js';
export { generateToken, verifyToken, createGuestToken, generateGuestUsername } from './auth.js';
export type { AuthPayload } from './auth.js';
export {
  sanitizeInput,
  validateUsername,
  validateRoomName,
  validateChatMessage,
  validateGameAction,
} from './validation.js';
export type { ValidationResult } from './validation.js';
export { RateLimiter, gameActionLimiter, apiLimiter, chatLimiter } from './rateLimiter.js';
export {
  helmetMiddleware,
  apiRateLimitMiddleware,
  socketAuthMiddleware,
  authMiddleware,
} from './middleware.js';
export {
  validateMoveRate,
  validateScoreProgression,
  resetPlayerTracker,
  getViolationCount,
} from './antiCheat.js';
