// Authentication module — JWT-based token generation and verification

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { SecurityConfig } from './config.js';

export interface AuthPayload {
  username: string;
  sessionId: string;
  isGuest: boolean;
  iat?: number;
  exp?: number;
}

/**
 * Generate a guest username like "Guest_A3F2"
 */
export function generateGuestUsername(): string {
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `Guest_${suffix}`;
}

/**
 * Create a JWT for an authenticated or guest user.
 */
export function generateToken(username: string, isGuest = false): string {
  const payload: Omit<AuthPayload, 'iat' | 'exp'> = {
    username,
    sessionId: crypto.randomUUID(),
    isGuest,
  };

  return jwt.sign(payload, SecurityConfig.jwt.secret, {
    expiresIn: SecurityConfig.jwt.expiresIn,
    issuer: SecurityConfig.jwt.issuer,
  });
}

/**
 * Verify and decode a JWT. Returns null if invalid.
 */
export function verifyToken(token: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, SecurityConfig.jwt.secret, {
      issuer: SecurityConfig.jwt.issuer,
    }) as AuthPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Create a guest token for anonymous players.
 */
export function createGuestToken(): { token: string; username: string } {
  const username = generateGuestUsername();
  const token = generateToken(username, true);
  return { token, username };
}
