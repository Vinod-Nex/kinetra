export const prerender = false;

import type { APIRoute } from 'astro';
import { hashPassword, verifyCsrfSubmission, verifyPasswordHash } from '../../../lib/authSecurity';
import { performSignOut } from '../../../lib/authService';
import {
  AVATAR_TONES,
  evaluatePasswordStrength,
  USER_ROLES,
  USER_SPORTS,
  VISIBILITY_OPTIONS,
  type AvatarTone,
  type RegisteredKitDevice,
  type UserRole,
  type UserSport,
  type VisibilityScope,
} from '../../../lib/authTypes';
import {
  buildSeedDemoAccount,
  clearAllDemoCookies,
  readDemoAccount,
  readDemoSession,
  toPublicAuthUser,
  writeDemoAccount,
  writeDemoSession,
} from '../../../lib/demoAuthStore';
import { createSupabaseRequestClient, isSupabaseConfigured } from '../../../lib/supabase';

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  if (!locals.user) {
    return json(401, { error: 'Please log in to manage your account.' });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json(400, { error: 'Invalid request body.' });
  }

  const csrfToken = typeof payload.csrfToken === 'string' ? payload.csrfToken : '';
  if (!verifyCsrfSubmission(request, cookies, csrfToken)) {
    return json(403, { error: 'Security check failed. Please reload and try again.' });
  }

  const action = typeof payload.action === 'string' ? payload.action : '';

  if (action === 'sign_out_all') {
    await performSignOut({ request, cookies, scope: 'global' });
    return json(200, { ok: true, redirectTo: '/logout' });
  }

  if (action === 'delete_account') {
    const confirmText =
      typeof payload.confirmText === 'string' ? payload.confirmText.trim() : '';
    if (confirmText !== 'DELETE MY ACCOUNT') {
      return json(400, {
        error: 'Please type DELETE MY ACCOUNT exactly to confirm account deletion.',
      });
    }

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseRequestClient({ request, cookies });
      if (supabase) {
        await supabase.auth.updateUser({
          data: { deleted_requested_at: new Date().toISOString() },
        });
        await supabase.auth.signOut({ scope: 'global' });
      }
      return json(200, { ok: true, redirectTo: '/logout?deleted=1' });
    }

    clearAllDemoCookies(cookies);
    return json(200, { ok: true, redirectTo: '/logout?deleted=1' });
  }

  // Supabase mode mutations (stored via user_metadata + synced SQL tables when enabled)
  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });

    if (action === 'update_profile') {
      const fullName =
        typeof payload.fullName === 'string'
          ? payload.fullName.trim()
          : locals.user.fullName;
      const role = USER_ROLES.includes(payload.role as UserRole)
        ? (payload.role as UserRole)
        : locals.user.role;
      const mainSport = USER_SPORTS.includes(payload.mainSport as UserSport)
        ? (payload.mainSport as UserSport)
        : locals.user.mainSport;
      const country =
        typeof payload.country === 'string'
          ? payload.country.trim()
          : locals.user.country;
      const avatarTone = AVATAR_TONES.some((t) => t.id === payload.avatarTone)
        ? (payload.avatarTone as AvatarTone)
        : locals.user.avatarTone;
      const avatarCustomLabel =
        typeof payload.avatarCustomLabel === 'string' && payload.avatarCustomLabel.trim()
          ? payload.avatarCustomLabel.trim().slice(0, 48)
          : null;

      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          role,
          main_sport: mainSport,
          country,
          avatar_tone: avatarTone,
          avatar_label: avatarCustomLabel,
        },
      });
      if (error) return json(400, { error: 'Could not update profile details.' });
      return json(200, {
        ok: true,
        user: {
          ...locals.user,
          fullName,
          role,
          mainSport,
          country,
          avatarTone,
          avatarCustomLabel,
        },
      });
    }

    if (action === 'change_password') {
      const newPassword =
        typeof payload.newPassword === 'string' ? payload.newPassword : '';
      const strength = evaluatePasswordStrength(newPassword);
      if (!strength.checks.minLength || strength.score < 2) {
        return json(400, { error: 'Password must be at least 8 characters and stronger.' });
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return json(400, { error: 'Could not update password.' });
      return json(200, { ok: true, message: 'Password updated cleanly.' });
    }

    if (action === 'register_kit') {
      const serial =
        typeof payload.serialNumber === 'string'
          ? payload.serialNumber.trim().toUpperCase()
          : '';
      const nickname =
        typeof payload.nickname === 'string' ? payload.nickname.trim().slice(0, 48) : '';
      const size = (
        ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(String(payload.size))
          ? String(payload.size)
          : 'M'
      ) as RegisteredKitDevice['size'];

      if (serial.length < 4) {
        return json(400, { error: 'Enter a valid serial number (at least 4 characters).' });
      }

      const newKit: RegisteredKitDevice = {
        id: `kit-${Date.now().toString(36)}`,
        serialNumber: serial,
        nickname: nickname || `KINETRA Vest (${size})`,
        size,
        firmwareVersion: 'v0.9.4-pilot',
        batteryPct: 100,
        lastSyncIso: new Date().toISOString(),
        status: 'Awaiting sync',
      };
      const nextKits = [newKit, ...locals.user.kits].slice(0, 6);
      const { error } = await supabase.auth.updateUser({ data: { kits: nextKits } });
      if (error) return json(400, { error: 'Could not register hardware kit.' });
      return json(200, { ok: true, user: { ...locals.user, kits: nextKits } });
    }

    if (action === 'update_privacy') {
      const visibility = VISIBILITY_OPTIONS.includes(payload.visibility as VisibilityScope)
        ? (payload.visibility as VisibilityScope)
        : locals.user.consents.visibility;
      const productUpdates = Boolean(payload.productUpdates);
      const { error } = await supabase.auth.updateUser({
        data: { visibility, product_updates: productUpdates },
      });
      if (error) return json(400, { error: 'Could not update privacy settings.' });
      return json(200, {
        ok: true,
        user: {
          ...locals.user,
          consents: {
            ...locals.user.consents,
            visibility,
            productUpdates,
          },
        },
      });
    }

    if (action === 'update_notifications') {
      const notifications = {
        pilotMilestones: Boolean(payload.pilotMilestones),
        replaySyncAlerts: Boolean(payload.replaySyncAlerts),
        shareRequests: Boolean(payload.shareRequests),
        securityAlerts: Boolean(payload.securityAlerts),
      };
      const { error } = await supabase.auth.updateUser({
        data: {
          notify_pilot: notifications.pilotMilestones,
          notify_replay: notifications.replaySyncAlerts,
          notify_share: notifications.shareRequests,
        },
      });
      if (error) return json(400, { error: 'Could not update notifications.' });
      return json(200, { ok: true, user: { ...locals.user, notifications } });
    }

    return json(400, { error: 'Unsupported account action.' });
  }

  // Demo mode mutations backed by HMAC-signed httpOnly cookies
  const session = await readDemoSession(cookies);
  if (!session) return json(401, { error: 'Session expired. Please log in again.' });
  const stored = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());

  if (action === 'update_profile') {
    const fullName =
      typeof payload.fullName === 'string' ? payload.fullName.trim() : stored.fullName;
    if (fullName.length < 2) {
      return json(400, { error: 'Full name must be at least 2 characters.' });
    }
    const role = USER_ROLES.includes(payload.role as UserRole)
      ? (payload.role as UserRole)
      : stored.role;
    const mainSport = USER_SPORTS.includes(payload.mainSport as UserSport)
      ? (payload.mainSport as UserSport)
      : stored.mainSport;
    const country =
      typeof payload.country === 'string' && payload.country.trim()
        ? payload.country.trim()
        : stored.country;
    const avatarTone = AVATAR_TONES.some((t) => t.id === payload.avatarTone)
      ? (payload.avatarTone as AvatarTone)
      : stored.avatarTone;
    const avatarCustomLabel =
      typeof payload.avatarCustomLabel === 'string' && payload.avatarCustomLabel.trim()
        ? payload.avatarCustomLabel.trim().slice(0, 48)
        : null;

    const updated = {
      ...stored,
      fullName,
      role,
      mainSport,
      country,
      avatarTone,
      avatarCustomLabel,
    };
    await writeDemoAccount(cookies, request, updated);
    return json(200, { ok: true, user: toPublicAuthUser(updated, session) });
  }

  if (action === 'change_password') {
    const currentPassword =
      typeof payload.currentPassword === 'string' ? payload.currentPassword : '';
    const newPassword = typeof payload.newPassword === 'string' ? payload.newPassword : '';
    const validCurrent = await verifyPasswordHash(currentPassword, stored.passwordHash);
    if (!validCurrent) {
      return json(400, { error: 'Current password is incorrect.' });
    }
    const strength = evaluatePasswordStrength(newPassword);
    if (!strength.checks.minLength || strength.score < 2) {
      return json(400, {
        error: 'New password must be at least 8 characters and include at least two character types.',
      });
    }
    const updated = {
      ...stored,
      passwordHash: await hashPassword(newPassword),
      sessionVersion: stored.sessionVersion + 1,
    };
    await writeDemoAccount(cookies, request, updated);
    const refreshedSession = await writeDemoSession(
      cookies,
      request,
      updated,
      session.authProvider,
    );
    return json(200, {
      ok: true,
      user: toPublicAuthUser(updated, refreshedSession),
      message: 'Password updated and other sessions rotated.',
    });
  }

  if (action === 'register_kit') {
    const serial =
      typeof payload.serialNumber === 'string'
        ? payload.serialNumber.trim().toUpperCase()
        : '';
    const nickname =
      typeof payload.nickname === 'string' ? payload.nickname.trim().slice(0, 48) : '';
    const size = (
      ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(String(payload.size))
        ? String(payload.size)
        : 'M'
    ) as RegisteredKitDevice['size'];

    if (serial.length < 4) {
      return json(400, { error: 'Please enter a valid kit serial number (min 4 characters).' });
    }
    const duplicate = stored.kits.some((k) => k.serialNumber === serial);
    if (duplicate) {
      return json(400, { error: `Kit ${serial} is already registered to this account.` });
    }

    const newKit: RegisteredKitDevice = {
      id: `kit-${Date.now().toString(36)}`,
      serialNumber: serial,
      nickname: nickname || `KINETRA Vest (${size})`,
      size,
      firmwareVersion: 'v0.9.4-pilot',
      batteryPct: 100,
      lastSyncIso: new Date().toISOString(),
      status: 'Awaiting sync',
    };

    const updated = {
      ...stored,
      kits: [newKit, ...stored.kits].slice(0, 5),
    };
    await writeDemoAccount(cookies, request, updated);
    return json(200, { ok: true, user: toPublicAuthUser(updated, session) });
  }

  if (action === 'update_privacy') {
    const visibility = VISIBILITY_OPTIONS.includes(payload.visibility as VisibilityScope)
      ? (payload.visibility as VisibilityScope)
      : stored.consents.visibility;
    const productUpdates = Boolean(payload.productUpdates);
    const updated = {
      ...stored,
      consents: {
        ...stored.consents,
        visibility,
        productUpdates,
      },
    };
    await writeDemoAccount(cookies, request, updated);
    return json(200, { ok: true, user: toPublicAuthUser(updated, session) });
  }

  if (action === 'update_notifications') {
    const updated = {
      ...stored,
      notifications: {
        pilotMilestones: Boolean(payload.pilotMilestones),
        replaySyncAlerts: Boolean(payload.replaySyncAlerts),
        shareRequests: Boolean(payload.shareRequests),
        securityAlerts: Boolean(payload.securityAlerts),
      },
    };
    await writeDemoAccount(cookies, request, updated);
    return json(200, { ok: true, user: toPublicAuthUser(updated, session) });
  }

  if (action === 'confirm_guardian_demo') {
    const updated = {
      ...stored,
      guardianConfirmed: true,
    };
    await writeDemoAccount(cookies, request, updated);
    return json(200, { ok: true, user: toPublicAuthUser(updated, session) });
  }

  return json(400, { error: 'Unsupported account action.' });
};
