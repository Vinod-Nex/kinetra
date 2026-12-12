import type { AstroCookies } from 'astro';
import {
  generateRandomToken,
  hashPassword,
  isHttpsRequest,
  signPayload,
  verifyPasswordHash,
  verifySignedPayload,
} from './authSecurity';
import type {
  AccountOrderRecord,
  ActiveSessionRecord,
  AvatarTone,
  ConsentPreferences,
  NotificationPreferences,
  PublicAuthUser,
  RegisteredKitDevice,
  UserRole,
  UserSport,
  VisibilityScope,
} from './authTypes';

const ACCOUNT_COOKIE_NAME = 'kinetra_demo_account';
const SESSION_COOKIE_NAME = 'kinetra_demo_session';
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 7;

export const DEMO_SEED_CREDENTIALS = {
  email: 'athlete@kinetra.sport',
  password: 'KinetraDemo2026!',
} as const;

export interface DemoAccountRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  mainSport: UserSport;
  country: string;
  dateOfBirth: string;
  ageGroup: '16-17' | '18+';
  parentEmail: string | null;
  guardianConfirmed: boolean;
  emailConfirmed: boolean;
  avatarTone: AvatarTone;
  avatarCustomLabel: string | null;
  consents: ConsentPreferences;
  notifications: NotificationPreferences;
  kits: RegisteredKitDevice[];
  orders: AccountOrderRecord[];
  sessionVersion: number;
}

export interface DemoSessionToken {
  accountId: string;
  sid: string;
  authProvider: 'password' | 'magic-link' | 'google';
  sessionVersion: number;
  issuedAt: string;
}

export interface DemoPurposeToken {
  purpose: 'verify-email' | 'reset-password' | 'magic-link';
  accountId: string;
  email: string;
  exp: number;
}

export async function buildSeedDemoAccount(): Promise<DemoAccountRecord> {
  return {
    id: 'demo-usr-knt-01',
    email: DEMO_SEED_CREDENTIALS.email,
    passwordHash: await hashPassword(DEMO_SEED_CREDENTIALS.password),
    fullName: 'Maya Lindqvist',
    role: 'Athlete',
    mainSport: 'Football',
    country: 'Ireland',
    dateOfBirth: '2001-05-14',
    ageGroup: '18+',
    parentEmail: null,
    guardianConfirmed: true,
    emailConfirmed: true,
    avatarTone: 'cobalt',
    avatarCustomLabel: null,
    consents: {
      visibility: 'coach',
      productUpdates: false,
      termsAcceptedAt: '2026-11-01T10:00:00Z',
    },
    notifications: {
      pilotMilestones: true,
      replaySyncAlerts: true,
      shareRequests: true,
      securityAlerts: true,
    },
    kits: [
      {
        id: 'kit-demo-1',
        serialNumber: 'KNT-G1-0482',
        nickname: 'Matchday Vest (Pilot Gen 1)',
        size: 'M',
        firmwareVersion: 'v0.9.4-pilot',
        batteryPct: 86,
        lastSyncIso: '2026-12-09T18:30:00Z',
        status: 'Pilot unit',
      },
    ],
    orders: [
      {
        id: 'KNT-2028-1042',
        createdAt: '2026-12-08T14:20:00Z',
        itemName: 'KINETRA Complete Kit (Gen 1)',
        sport: 'Football',
        size: 'M (placeholder)',
        colour: 'Standard',
        totalEurCents: 79900,
        vatIncluded: true,
        status: 'Pre-order queued',
      },
    ],
    sessionVersion: 1,
  };
}

export async function readDemoAccount(cookies: AstroCookies): Promise<DemoAccountRecord | null> {
  const token = cookies.get(ACCOUNT_COOKIE_NAME)?.value;
  return verifySignedPayload<DemoAccountRecord>(token);
}

export async function writeDemoAccount(
  cookies: AstroCookies,
  request: Request,
  account: DemoAccountRecord,
): Promise<void> {
  const signed = await signPayload(account);
  cookies.set(ACCOUNT_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: COOKIE_MAX_AGE_SEC,
  });
}

export async function readDemoSession(cookies: AstroCookies): Promise<DemoSessionToken | null> {
  const token = cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySignedPayload<DemoSessionToken>(token);
}

export async function writeDemoSession(
  cookies: AstroCookies,
  request: Request,
  account: DemoAccountRecord,
  authProvider: DemoSessionToken['authProvider'],
): Promise<DemoSessionToken> {
  const session: DemoSessionToken = {
    accountId: account.id,
    sid: `sess_${generateRandomToken(8)}`,
    authProvider,
    sessionVersion: account.sessionVersion,
    issuedAt: new Date().toISOString(),
  };
  const signed = await signPayload(session);
  cookies.set(SESSION_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: COOKIE_MAX_AGE_SEC,
  });
  return session;
}

export function clearDemoSessionCookie(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
}

export function clearAllDemoCookies(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
  cookies.delete(ACCOUNT_COOKIE_NAME, { path: '/' });
}

export function toPublicAuthUser(
  account: DemoAccountRecord,
  session: DemoSessionToken,
): PublicAuthUser {
  const sessions: ActiveSessionRecord[] = [
    {
      id: session.sid,
      deviceLabel: 'Current browser session (Demo cookie)',
      locationLabel: `${account.country || 'Local preview'}`,
      lastActiveIso: session.issuedAt,
      isCurrent: true,
    },
    {
      id: 'sess_mobile_companion',
      deviceLabel: 'KINETRA Mobile App (Simulated BLE pair)',
      locationLabel: `${account.country || 'Pitchside'}`,
      lastActiveIso: '2026-12-09T18:30:00Z',
      isCurrent: false,
    },
  ];

  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
    mainSport: account.mainSport,
    country: account.country,
    dateOfBirth: account.dateOfBirth,
    ageGroup: account.ageGroup,
    parentEmail: account.parentEmail,
    guardianConfirmed: account.guardianConfirmed,
    emailConfirmed: account.emailConfirmed,
    limitedAccount: account.ageGroup === '16-17' && !account.guardianConfirmed,
    avatarTone: account.avatarTone,
    avatarCustomLabel: account.avatarCustomLabel,
    authProvider: session.authProvider,
    authMode: 'demo',
    consents: account.consents,
    notifications: account.notifications,
    kits: account.kits,
    orders: account.orders,
    sessions,
  };
}

export async function getAuthenticatedDemoUser(
  cookies: AstroCookies,
): Promise<PublicAuthUser | null> {
  const session = await readDemoSession(cookies);
  if (!session) return null;

  const storedAccount = await readDemoAccount(cookies);
  const account = storedAccount ?? (await buildSeedDemoAccount());
  if (account.id !== session.accountId) return null;
  if (account.sessionVersion !== session.sessionVersion) return null;
  if (!account.emailConfirmed) return null;

  return toPublicAuthUser(account, session);
}

export async function verifyDemoCredentials(
  cookies: AstroCookies,
  email: string,
  password: string,
): Promise<
  | { ok: true; account: DemoAccountRecord }
  | { ok: false; reason: 'invalid' | 'unconfirmed' }
> {
  const normalizedEmail = email.trim().toLowerCase();
  const stored = await readDemoAccount(cookies);

  if (stored && stored.email.toLowerCase() === normalizedEmail) {
    const valid = await verifyPasswordHash(password, stored.passwordHash);
    if (!valid) return { ok: false, reason: 'invalid' };
    if (!stored.emailConfirmed) return { ok: false, reason: 'unconfirmed' };
    return { ok: true, account: stored };
  }

  if (normalizedEmail === DEMO_SEED_CREDENTIALS.email) {
    if (password !== DEMO_SEED_CREDENTIALS.password) {
      return { ok: false, reason: 'invalid' };
    }
    const seeded = await buildSeedDemoAccount();
    return { ok: true, account: seeded };
  }

  return { ok: false, reason: 'invalid' };
}

export async function issueDemoPurposeToken(
  purpose: DemoPurposeToken['purpose'],
  accountId: string,
  email: string,
  ttlMinutes = 30,
): Promise<string> {
  return signPayload({
    purpose,
    accountId,
    email,
    exp: Date.now() + ttlMinutes * 60 * 1000,
  } satisfies DemoPurposeToken);
}

export async function verifyDemoPurposeToken(
  token: string,
  expectedPurpose: DemoPurposeToken['purpose'],
): Promise<DemoPurposeToken | null> {
  const payload = await verifySignedPayload<DemoPurposeToken>(token);
  if (!payload) return null;
  if (payload.purpose !== expectedPurpose) return null;
  if (payload.exp < Date.now()) return null;
  return payload;
}

export async function updateDemoProfile(
  cookies: AstroCookies,
  request: Request,
  patch: Partial<{
    fullName: string;
    role: UserRole;
    mainSport: UserSport;
    country: string;
    avatarTone: AvatarTone;
    avatarCustomLabel: string | null;
    visibility: VisibilityScope;
    productUpdates: boolean;
    notifications: NotificationPreferences;
    guardianConfirmed: boolean;
  }>,
): Promise<PublicAuthUser | null> {
  const session = await readDemoSession(cookies);
  if (!session) return null;
  const existing = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());

  const updated: DemoAccountRecord = {
    ...existing,
    fullName: patch.fullName ?? existing.fullName,
    role: patch.role ?? existing.role,
    mainSport: patch.mainSport ?? existing.mainSport,
    country: patch.country ?? existing.country,
    avatarTone: patch.avatarTone ?? existing.avatarTone,
    avatarCustomLabel:
      patch.avatarCustomLabel !== undefined
        ? patch.avatarCustomLabel
        : existing.avatarCustomLabel,
    guardianConfirmed: patch.guardianConfirmed ?? existing.guardianConfirmed,
    consents: {
      ...existing.consents,
      visibility: patch.visibility ?? existing.consents.visibility,
      productUpdates: patch.productUpdates ?? existing.consents.productUpdates,
    },
    notifications: patch.notifications ?? existing.notifications,
  };

  await writeDemoAccount(cookies, request, updated);
  return toPublicAuthUser(updated, session);
}
