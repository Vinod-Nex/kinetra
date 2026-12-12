export const USER_ROLES = ['Athlete', 'Coach', 'Club admin', 'Scout'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_SPORTS = ['Football', 'Basketball', 'Rugby', 'Other'] as const;
export type UserSport = (typeof USER_SPORTS)[number];

export const VISIBILITY_OPTIONS = ['nobody', 'coach', 'team'] as const;
export type VisibilityScope = (typeof VISIBILITY_OPTIONS)[number];

export const AVATAR_TONES = [
  { id: 'cobalt', label: 'KINETRA Cobalt', bg: '#1868db', fg: '#ffffff' },
  { id: 'purple', label: 'Discovery Purple', bg: '#964ac0', fg: '#ffffff' },
  { id: 'charcoal', label: 'Surface Dark', bg: '#1f1f21', fg: '#ffffff' },
  { id: 'sky', label: 'Ice Blue', bg: '#e9f2fe', fg: '#1868db' },
] as const;
export type AvatarTone = (typeof AVATAR_TONES)[number]['id'];

export interface RegisteredKitDevice {
  id: string;
  serialNumber: string;
  nickname: string;
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
  firmwareVersion: string;
  batteryPct: number;
  lastSyncIso: string;
  status: 'Active' | 'Pilot unit' | 'Awaiting sync';
}

export interface AccountOrderRecord {
  id: string;
  createdAt: string;
  itemName: string;
  sport: string;
  size: string;
  colour: string;
  totalEurCents: number;
  vatIncluded: true;
  status: 'Pre-order queued' | 'Deposit refundable' | 'Awaiting 2027 pilot completion';
}

export interface ActiveSessionRecord {
  id: string;
  deviceLabel: string;
  locationLabel: string;
  lastActiveIso: string;
  isCurrent: boolean;
}

export interface ConsentPreferences {
  visibility: VisibilityScope;
  productUpdates: boolean;
  termsAcceptedAt: string;
}

export interface NotificationPreferences {
  pilotMilestones: boolean;
  replaySyncAlerts: boolean;
  shareRequests: boolean;
  securityAlerts: boolean;
}

export interface PublicAuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  mainSport: UserSport;
  country: string;
  dateOfBirth: string;
  ageGroup: '16-17' | '18+';
  parentEmail: string | null;
  guardianConfirmed: boolean;
  emailConfirmed: boolean;
  limitedAccount: boolean;
  avatarTone: AvatarTone;
  avatarCustomLabel: string | null;
  authProvider: 'password' | 'magic-link' | 'google';
  authMode: 'supabase' | 'demo';
  consents: ConsentPreferences;
  notifications: NotificationPreferences;
  kits: RegisteredKitDevice[];
  orders: AccountOrderRecord[];
  sessions: ActiveSessionRecord[];
}

export type AgeEvaluation =
  | { status: 'invalid'; message: string }
  | { status: 'under-16'; age: number; message: string }
  | { status: 'minor-16-17'; age: number; message: string }
  | { status: 'adult-18-plus'; age: number; message: string };

/**
 * Computes age in whole years as of UTC today from a YYYY-MM-DD date string.
 */
export function calculateAgeFromDob(dobIso: string, now: Date = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobIso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const birthDate = new Date(Date.UTC(year, month - 1, day));
  if (
    birthDate.getUTCFullYear() !== year ||
    birthDate.getUTCMonth() !== month - 1 ||
    birthDate.getUTCDate() !== day
  ) {
    return null;
  }

  let age = now.getUTCFullYear() - year;
  const monthDiff = now.getUTCMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < day)) {
    age -= 1;
  }
  return age;
}

/**
 * Enforces KINETRA registration age safeguard (<16 blocked, 16-17 guardian required, 18+ full).
 */
export function evaluateAgeRule(dobIso: string): AgeEvaluation {
  const age = calculateAgeFromDob(dobIso);
  if (age === null || age < 0 || age > 120) {
    return { status: 'invalid', message: 'Please enter a valid date of birth.' };
  }
  if (age < 16) {
    return {
      status: 'under-16',
      age,
      message:
        'Users under 16 cannot create an independent account. Please join through a parent/guardian or your pilot club.',
    };
  }
  if (age < 18) {
    return {
      status: 'minor-16-17',
      age,
      message:
        'Ages 16–17 require a parent or guardian email. Your account stays limited until guardian confirmation.',
    };
  }
  return {
    status: 'adult-18-plus',
    age,
    message: 'Eligible for full adult athlete/coach account.',
  };
}

/**
 * Evaluates password strength on a 0–4 scale matching client and server validation rules.
 */
export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpperAndLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const minLength = password.length >= 8;
  const hasUpperAndLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!minLength) {
    return {
      score: password.length > 0 ? 1 : 0,
      label: 'Too short',
      checks: { minLength, hasUpperAndLower, hasNumber, hasSymbol },
    };
  }

  const passed = [minLength, hasUpperAndLower, hasNumber, hasSymbol].filter(Boolean).length;
  const labels: Record<number, PasswordStrengthResult['label']> = {
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };

  return {
    score: passed as 1 | 2 | 3 | 4,
    label: labels[passed] ?? 'Weak',
    checks: { minLength, hasUpperAndLower, hasNumber, hasSymbol },
  };
}

/**
 * Prevents open-redirect vulnerabilities by allowing only local root-relative paths.
 */
export function sanitizeRedirectPath(rawNext: string | null | undefined, fallback = '/account'): string {
  if (!rawNext || typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, 'https://kinetra.local');
    if (parsed.origin !== 'https://kinetra.local') return fallback;
    const path = `${parsed.pathname}${parsed.search}`;
    if (path === '/logout' || path.startsWith('/api/auth/logout')) return fallback;
    return path;
  } catch {
    return fallback;
  }
}

export function getInitials(fullName: string, email: string): string {
  const cleaned = fullName.trim();
  if (cleaned) {
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase() || 'KT';
}
