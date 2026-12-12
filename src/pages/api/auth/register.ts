export const prerender = false;

import type { APIRoute } from 'astro';
import { hashPassword, verifyCsrfSubmission } from '../../../lib/authSecurity';
import {
  evaluateAgeRule,
  evaluatePasswordStrength,
  USER_ROLES,
  USER_SPORTS,
  type UserRole,
  type UserSport,
} from '../../../lib/authTypes';
import {
  issueDemoPurposeToken,
  type DemoAccountRecord,
  writeDemoAccount,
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

export const POST: APIRoute = async ({ request, cookies }) => {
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

  const fullName = typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';
  const roleRaw = typeof payload.role === 'string' ? payload.role : 'Athlete';
  const sportRaw = typeof payload.mainSport === 'string' ? payload.mainSport : 'Football';
  const country = typeof payload.country === 'string' ? payload.country.trim() : '';
  const dateOfBirth =
    typeof payload.dateOfBirth === 'string' ? payload.dateOfBirth.trim() : '';
  const parentEmailRaw =
    typeof payload.parentEmail === 'string' ? payload.parentEmail.trim().toLowerCase() : '';
  const acceptTerms = payload.acceptTerms === true;
  const productUpdates = payload.productUpdates === true;

  if (!fullName || fullName.length < 2) {
    return json(400, { error: 'Please enter your full name.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Please enter a valid email address.' });
  }
  const strength = evaluatePasswordStrength(password);
  if (!strength.checks.minLength || strength.score < 2) {
    return json(400, {
      error:
        'Password must be at least 8 characters and include at least two of: uppercase/lowercase letters, numbers, or symbols.',
    });
  }
  if (!country) {
    return json(400, { error: 'Please select or enter your country.' });
  }
  if (!acceptTerms) {
    return json(400, { error: 'You must accept the Terms and Privacy Policy to continue.' });
  }

  const role: UserRole = USER_ROLES.includes(roleRaw as UserRole)
    ? (roleRaw as UserRole)
    : 'Athlete';
  const mainSport: UserSport = USER_SPORTS.includes(sportRaw as UserSport)
    ? (sportRaw as UserSport)
    : 'Football';

  const ageCheck = evaluateAgeRule(dateOfBirth);
  if (ageCheck.status === 'invalid') {
    return json(400, { error: ageCheck.message });
  }
  if (ageCheck.status === 'under-16') {
    return json(403, { error: ageCheck.message, under16Blocked: true });
  }

  const isMinor = ageCheck.status === 'minor-16-17';
  if (isMinor) {
    if (!parentEmailRaw || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmailRaw)) {
      return json(400, {
        error: 'Users aged 16 to 17 must enter a valid parent or guardian email address.',
      });
    }
    if (parentEmailRaw === email) {
      return json(400, {
        error: 'Parent or guardian email must be different from your own email address.',
      });
    }
  }

  const origin = new URL(request.url).origin;
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/api/auth/callback?next=/account`,
        data: {
          full_name: fullName,
          role,
          main_sport: mainSport,
          country,
          date_of_birth: dateOfBirth,
          age_group: isMinor ? '16-17' : '18+',
          parent_email: isMinor ? parentEmailRaw : null,
          guardian_confirmed: !isMinor,
          visibility: 'nobody',
          product_updates: productUpdates,
          terms_accepted_at: nowIso,
          avatar_tone: 'cobalt',
        },
      },
    });

    if (error) {
      // Generic safe message avoids revealing whether email is already registered when possible
      return json(400, {
        error: 'Could not complete registration. Please review your details and try again.',
      });
    }

    return json(200, {
      ok: true,
      mode: 'supabase',
      email,
      ageGroup: isMinor ? '16-17' : '18+',
      parentEmail: isMinor ? parentEmailRaw : null,
    });
  }

  // Demo mode cookie-backed registration
  const accountId = `demo-usr-${Date.now().toString(36)}`;
  const account: DemoAccountRecord = {
    id: accountId,
    email,
    passwordHash: await hashPassword(password),
    fullName,
    role,
    mainSport,
    country,
    dateOfBirth,
    ageGroup: isMinor ? '16-17' : '18+',
    parentEmail: isMinor ? parentEmailRaw : null,
    guardianConfirmed: !isMinor,
    emailConfirmed: false,
    avatarTone: 'cobalt',
    avatarCustomLabel: null,
    consents: {
      visibility: 'nobody',
      productUpdates,
      termsAcceptedAt: nowIso,
    },
    notifications: {
      pilotMilestones: true,
      replaySyncAlerts: true,
      shareRequests: true,
      securityAlerts: true,
    },
    kits: [],
    orders: [],
    sessionVersion: 1,
  };

  await writeDemoAccount(cookies, request, account);
  const verifyToken = await issueDemoPurposeToken('verify-email', accountId, email, 60);

  return json(200, {
    ok: true,
    mode: 'demo',
    email,
    ageGroup: account.ageGroup,
    parentEmail: account.parentEmail,
    demoVerifyUrl: `/api/auth/callback?demo_token=${encodeURIComponent(verifyToken)}&next=/account`,
  });
};
