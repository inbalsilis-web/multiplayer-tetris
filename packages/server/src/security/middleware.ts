// Security middleware for Express and Socket.io

import type { Request, Response, NextFunction } from 'express';
import type { Socket } from 'socket.io';
import helmet from 'helmet';
import { verifyToken } from './auth.js';
import { apiLimiter } from './rateLimiter.js';
import type { AuthPayload } from './auth.js';

/**
 * Helmet middleware — sets secure HTTP headers.
 */
export const helmetMiddleware = helmet();

/**
 * Express rate-limiting middleware for API endpoints.
 */
export function apiRateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip ?? req.socket.remoteAddress ?? 'unknown';
  if (!apiLimiter.check(key)) {
    res.status(429).json({ error: 'Too many requests. Please slow down.' });
    return;
  }
  next();
}

/**
 * Socket.io authentication middleware.
 * Checks for a token in the handshake auth object.
 * If no token is provided, creates a guest session.
 */
export function socketAuthMiddleware(
  socket: Socket,
  next: (err?: Error) => void
): void {
  const token = socket.handshake.auth?.token as string | undefined;

  if (token) {
    const payload = verifyToken(token);
    if (!payload) {
      return next(new Error('Authentication failed: invalid token'));
    }
    (socket.data as Record<string, unknown>).user = payload;
  } else {
    // Guest mode — allow connection without token
    const guestPayload: Omit<AuthPayload, 'iat' | 'exp'> = {
      username: `Guest_${socket.id.slice(0, 4).toUpperCase()}`,
      sessionId: socket.id,
      isGuest: true,
    };
    (socket.data as Record<string, unknown>).user = guestPayload;
  }

  next();
}

/**
 * Express middleware to verify JWT from Authorization header.
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or malformed authorization header' });
    return;
  }

  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  (req as Request & { user: AuthPayload }).user = payload;
  next();
}
