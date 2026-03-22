// Input validation and sanitization

import { SecurityConfig } from './config.js';

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const ROOM_NAME_REGEX = /^[a-zA-Z0-9_ -]+$/;
const HTML_TAG_REGEX = /<[^>]*>/g;

const BLOCKED_WORDS = ['admin', 'moderator', 'system', 'server'];

const VALID_GAME_ACTIONS = new Set([
  'move:left',
  'move:right',
  'move:down',
  'rotate:cw',
  'rotate:ccw',
  'hard_drop',
  'hold',
  'pause',
  'resume',
]);

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: string;
}

/**
 * Strip HTML tags from input to prevent XSS.
 */
export function sanitizeInput(input: string): string {
  return input.replace(HTML_TAG_REGEX, '').trim();
}

/**
 * Validate a username: alphanumeric + underscore, 3-20 chars.
 */
export function validateUsername(name: string): ValidationResult {
  const { minLength, maxLength } = SecurityConfig.validation.username;
  const sanitized = sanitizeInput(name);

  if (sanitized.length < minLength || sanitized.length > maxLength) {
    return { valid: false, error: `Username must be ${minLength}-${maxLength} characters` };
  }
  if (!USERNAME_REGEX.test(sanitized)) {
    return { valid: false, error: 'Username must contain only letters, numbers, and underscores' };
  }
  if (BLOCKED_WORDS.some((w) => sanitized.toLowerCase().includes(w))) {
    return { valid: false, error: 'Username contains a reserved word' };
  }
  return { valid: true, sanitized };
}

/**
 * Validate a room name: alphanumeric + underscore + space + hyphen, 3-30 chars.
 */
export function validateRoomName(name: string): ValidationResult {
  const { minLength, maxLength } = SecurityConfig.validation.roomName;
  const sanitized = sanitizeInput(name);

  if (sanitized.length < minLength || sanitized.length > maxLength) {
    return { valid: false, error: `Room name must be ${minLength}-${maxLength} characters` };
  }
  if (!ROOM_NAME_REGEX.test(sanitized)) {
    return { valid: false, error: 'Room name must contain only letters, numbers, spaces, hyphens, and underscores' };
  }
  return { valid: true, sanitized };
}

/**
 * Validate a chat message: max 200 chars, strip HTML.
 */
export function validateChatMessage(msg: string): ValidationResult {
  const { maxLength } = SecurityConfig.validation.chatMessage;
  const sanitized = sanitizeInput(msg);

  if (sanitized.length === 0) {
    return { valid: false, error: 'Message cannot be empty' };
  }
  if (sanitized.length > maxLength) {
    return { valid: false, error: `Message must be ${maxLength} characters or less` };
  }
  return { valid: true, sanitized };
}

/**
 * Validate that a game action is a known command.
 */
export function validateGameAction(action: string): ValidationResult {
  const sanitized = sanitizeInput(action);
  if (!VALID_GAME_ACTIONS.has(sanitized)) {
    return { valid: false, error: `Invalid game action: ${sanitized}` };
  }
  return { valid: true, sanitized };
}
