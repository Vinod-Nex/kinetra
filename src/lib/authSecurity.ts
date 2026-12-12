import type { AstroCookies } from 'astro';

const CSRF_COOKIE_NAME = 'kinetra_csrf';
const RATE_LIMIT_COOKIE_NAME = 'kinetra_rl';
const FALLBACK_RUNTIME_SECRET = 'kinetra-student-demo-ephemeral-signing-key-v1';

const MAX_LOGIN_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

interface RateBucket {
  count: number;
  resetAt: number;
}

const memoryRateMap = new Map<string, RateBucket>();

function getSigningSecret(): string {
  const envSecret = import.meta.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  return FALLBACK_RUNTIME_SECRET;
}

export function isHttpsRequest(request: Request): boolean {
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return false;
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

async function importHmacKey(): Promise<CryptoKey> {
  const keyBytes = new TextEncoder().encode(getSigningSecret());
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function signPayload(data: unknown): Promise<string> {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(data));
  const payloadB64 = toBase64Url(jsonBytes);
  const key = await importHmacKey();
  const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));
  return `${payloadB64}.${sigB64}`;
}

export async function verifySignedPayload<T>(token: string | undefined | null): Promise<T | null> {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedKey = await importHmacKey();
  const expectedSigBuffer = await crypto.subtle.sign(
    'HMAC',
    expectedKey,
    new TextEncoder().encode(payloadB64),
  );
  const expectedSigB64 = toBase64Url(new Uint8Array(expectedSigBuffer));
  if (!constantTimeEqual(sigB64, expectedSigB64)) return null;

  const bytes = fromBase64Url(payloadB64);
  if (!bytes) return null;
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateRandomToken(byteLength = 24): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = generateRandomToken(12);
  const hash = await sha256Hex(`${salt}:${password}:kinetra-pw`);
  return `${salt}:${hash}`;
}

export async function verifyPasswordHash(password: string, stored: string): Promise<boolean> {
  const [salt, expectedHash] = stored.split(':');
  if (!salt || !expectedHash) return false;
  const candidate = await sha256Hex(`${salt}:${password}:kinetra-pw`);
  return constantTimeEqual(candidate, expectedHash);
}

/**
 * Ensures an httpOnly CSRF cookie exists and returns its raw token for forms.
 */
export function ensureCsrfToken(cookies: AstroCookies, request: Request): string {
  const existing = cookies.get(CSRF_COOKIE_NAME)?.value;
  if (existing && /^[A-Za-z0-9_-]{16,128}$/.test(existing)) {
    return existing;
  }
  const fresh = generateRandomToken(24);
  cookies.set(CSRF_COOKIE_NAME, fresh, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return fresh;
}

/**
 * Verifies same-origin header (when supplied) AND constant-time CSRF token match.
 */
export function verifyCsrfSubmission(
  request: Request,
  cookies: AstroCookies,
  submittedToken: string | null | undefined,
): boolean {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const requestOrigin = new URL(request.url).origin;
      if (origin !== requestOrigin) return false;
    } catch {
      return false;
    }
  }

  const cookieToken = cookies.get(CSRF_COOKIE_NAME)?.value;
  if (!cookieToken || !submittedToken) return false;
  return constantTimeEqual(cookieToken, submittedToken.trim());
}

function getClientKey(request: Request, email?: string): string {
  const ip =
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    'local';
  return `${ip}::${(email ?? '').toLowerCase().trim()}`;
}

export async function checkLoginRateLimit(
  cookies: AstroCookies,
  request: Request,
  email: string,
): Promise<{ allowed: boolean; retryAfterSec: number; remaining: number }> {
  const now = Date.now();
  const key = getClientKey(request, email);
  const memBucket = memoryRateMap.get(key);
  if (memBucket && memBucket.resetAt > now && memBucket.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((memBucket.resetAt - now) / 1000)),
      remaining: 0,
    };
  }

  const signedCookie = cookies.get(RATE_LIMIT_COOKIE_NAME)?.value;
  const cookieBucket = await verifySignedPayload<{ count: number; resetAt: number }>(signedCookie);
  if (cookieBucket && cookieBucket.resetAt > now && cookieBucket.count >= MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((cookieBucket.resetAt - now) / 1000)),
      remaining: 0,
    };
  }

  const currentCount = Math.max(
    memBucket && memBucket.resetAt > now ? memBucket.count : 0,
    cookieBucket && cookieBucket.resetAt > now ? cookieBucket.count : 0,
  );
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, MAX_LOGIN_ATTEMPTS - currentCount),
  };
}

export async function recordFailedLoginAttempt(
  cookies: AstroCookies,
  request: Request,
  email: string,
): Promise<{ remaining: number; locked: boolean }> {
  const now = Date.now();
  const key = getClientKey(request, email);
  const existingMem = memoryRateMap.get(key);
  const signedCookie = cookies.get(RATE_LIMIT_COOKIE_NAME)?.value;
  const existingCookie = await verifySignedPayload<{ count: number; resetAt: number }>(signedCookie);

  const activeReset =
    existingMem && existingMem.resetAt > now
      ? existingMem.resetAt
      : existingCookie && existingCookie.resetAt > now
        ? existingCookie.resetAt
        : now + WINDOW_MS;

  const baseCount = Math.max(
    existingMem && existingMem.resetAt > now ? existingMem.count : 0,
    existingCookie && existingCookie.resetAt > now ? existingCookie.count : 0,
  );
  const nextBucket: RateBucket = {
    count: baseCount + 1,
    resetAt: activeReset,
  };

  memoryRateMap.set(key, nextBucket);
  const signed = await signPayload(nextBucket);
  cookies.set(RATE_LIMIT_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: Math.ceil(WINDOW_MS / 1000),
  });

  return {
    remaining: Math.max(0, MAX_LOGIN_ATTEMPTS - nextBucket.count),
    locked: nextBucket.count >= MAX_LOGIN_ATTEMPTS,
  };
}

export function clearLoginRateLimit(
  cookies: AstroCookies,
  request: Request,
  email: string,
): void {
  memoryRateMap.delete(getClientKey(request, email));
  cookies.delete(RATE_LIMIT_COOKIE_NAME, { path: '/' });
}
