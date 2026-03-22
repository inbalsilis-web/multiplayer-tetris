// In-memory sliding window rate limiter

import { SecurityConfig } from './config.js';

interface RateLimitEntry {
  timestamps: number[];
}

export class RateLimiter {
  private buckets = new Map<string, RateLimitEntry>();
  private readonly max: number;
  private readonly windowMs: number;

  constructor(config: { max: number; windowMs: number }) {
    this.max = config.max;
    this.windowMs = config.windowMs;
  }

  /**
   * Check if an action is allowed. Returns true if within limits.
   */
  check(key: string): boolean {
    const now = Date.now();
    let entry = this.buckets.get(key);

    if (!entry) {
      entry = { timestamps: [] };
      this.buckets.set(key, entry);
    }

    // Slide the window: drop timestamps outside the window
    entry.timestamps = entry.timestamps.filter((t) => now - t < this.windowMs);

    if (entry.timestamps.length >= this.max) {
      return false;
    }

    entry.timestamps.push(now);
    return true;
  }

  /**
   * Get remaining actions for a key.
   */
  remaining(key: string): number {
    const now = Date.now();
    const entry = this.buckets.get(key);
    if (!entry) return this.max;
    const active = entry.timestamps.filter((t) => now - t < this.windowMs);
    return Math.max(0, this.max - active.length);
  }

  /**
   * Remove a key (e.g., on disconnect).
   */
  reset(key: string): void {
    this.buckets.delete(key);
  }

  /**
   * Periodic cleanup of stale entries to prevent memory leaks.
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.buckets) {
      entry.timestamps = entry.timestamps.filter((t) => now - t < this.windowMs);
      if (entry.timestamps.length === 0) {
        this.buckets.delete(key);
      }
    }
  }
}

// Pre-configured rate limiters
export const gameActionLimiter = new RateLimiter(SecurityConfig.rateLimit.gameActions);
export const apiLimiter = new RateLimiter(SecurityConfig.rateLimit.api);
export const chatLimiter = new RateLimiter(SecurityConfig.rateLimit.chat);

// Cleanup stale entries every 60 seconds
setInterval(() => {
  gameActionLimiter.cleanup();
  apiLimiter.cleanup();
  chatLimiter.cleanup();
}, 60_000).unref();
