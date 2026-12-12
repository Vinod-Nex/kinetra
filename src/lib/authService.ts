import type { User } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';
import {
  clearDemoSessionCookie,
  getAuthenticatedDemoUser,
  toPublicAuthUser,
  type DemoAccountRecord,
  writeDemoAccount,
  writeDemoSession,
  readDemoAccount,
  buildSeedDemoAccount,
} from './demoAuthStore';
import { createSupabaseRequestClient, isSupabaseConfigured } from './supabase';
import type {
  AvatarTone,
  PublicAuthUser,
  UserRole,
  UserSport,
  VisibilityScope,
} from './authTypes';

function supabaseUserToPublic(user: User): PublicAuthUser {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    typeof meta.full_name === 'string'
      ? meta.full_name
      : typeof meta.name === 'string'
        ? meta.name
        : user.email?.split('@')[0] ?? 'Athlete';

  const role = (
    typeof meta.role === 'string' ? meta.role : 'Athlete'
  ) as UserRole;
  const mainSport = (
    typeof meta.main_sport === 'string' ? meta.main_sport : 'Football'
  ) as UserSport;
  const ageGroup = meta.age_group === '16-17' ? '16-17' : '18+';
  const guardianConfirmed =
    ageGroup === '16-17' ? Boolean(meta.guardian_confirmed) : true;

  return {
    id: user.id,
    email: user.email ?? '',
    fullName,
    role,
    mainSport,
    country: typeof meta.country === 'string' ? meta.country : 'Not set',
    dateOfBirth: typeof meta.date_of_birth === 'string' ? meta.date_of_birth : '2000-01-01',
    ageGroup,
    parentEmail: typeof meta.parent_email === 'string' ? meta.parent_email : null,
    guardianConfirmed,
    emailConfirmed: Boolean(user.email_confirmed_at),
    limitedAccount: ageGroup === '16-17' && !guardianConfirmed,
    avatarTone: (typeof meta.avatar_tone === 'string' ? meta.avatar_tone : 'cobalt') as AvatarTone,
    avatarCustomLabel: typeof meta.avatar_label === 'string' ? meta.avatar_label : null,
    authProvider:
      user.app_metadata?.provider === 'google' ? 'google' : 'password',
    authMode: 'supabase',
    consents: {
      visibility: (typeof meta.visibility === 'string' ? meta.visibility : 'nobody') as VisibilityScope,
      productUpdates: Boolean(meta.product_updates),
      termsAcceptedAt:
        typeof meta.terms_accepted_at === 'string'
          ? meta.terms_accepted_at
          : user.created_at,
    },
    notifications: {
      pilotMilestones: meta.notify_pilot !== false,
      replaySyncAlerts: meta.notify_replay !== false,
      shareRequests: meta.notify_share !== false,
      securityAlerts: true,
    },
    kits: Array.isArray(meta.kits) ? (meta.kits as PublicAuthUser['kits']) : [],
    orders: Array.isArray(meta.orders) ? (meta.orders as PublicAuthUser['orders']) : [],
    sessions: [
      {
        id: 'sb-current',
        deviceLabel: 'Current Supabase Auth session',
        locationLabel: 'Authenticated browser',
        lastActiveIso: user.last_sign_in_at ?? new Date().toISOString(),
        isCurrent: true,
      },
    ],
  };
}

/**
 * Resolves the active session user from Supabase (when configured) or Demo cookie store.
 */
export async function resolveRequestSession({
  request,
  cookies,
  onSupabaseHeaders,
}: {
  request: Request;
  cookies: AstroCookies;
  onSupabaseHeaders?: (headers: Record<string, string>) => void;
}): Promise<{ authMode: 'supabase' | 'demo'; user: PublicAuthUser | null }> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({
      request,
      cookies,
      onHeaders: onSupabaseHeaders,
    });
    if (!supabase) return { authMode: 'supabase', user: null };

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return { authMode: 'supabase', user: null };
    }
    return {
      authMode: 'supabase',
      user: supabaseUserToPublic(data.user),
    };
  }

  const demoUser = await getAuthenticatedDemoUser(cookies);
  return { authMode: 'demo', user: demoUser };
}

/**
 * Clears active session cookies (single device or all devices when scope = 'global').
 */
export async function performSignOut({
  request,
  cookies,
  scope = 'local',
}: {
  request: Request;
  cookies: AstroCookies;
  scope?: 'local' | 'global';
}): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (supabase) {
      await supabase.auth.signOut({ scope });
    }
    return;
  }

  if (scope === 'global') {
    const existing: DemoAccountRecord | null =
      (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());
    if (existing) {
      await writeDemoAccount(cookies, request, {
        ...existing,
        sessionVersion: existing.sessionVersion + 1,
      });
    }
  }
  clearDemoSessionCookie(cookies);
}

export async function createDemoOAuthSession(
  cookies: AstroCookies,
  request: Request,
): Promise<PublicAuthUser> {
  const existing = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());
  const googleAccount: DemoAccountRecord = {
    ...existing,
    emailConfirmed: true,
  };
  await writeDemoAccount(cookies, request, googleAccount);
  const session = await writeDemoSession(cookies, request, googleAccount, 'google');
  return toPublicAuthUser(googleAccount, session);
}
