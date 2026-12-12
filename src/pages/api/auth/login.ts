export const prerender = false;

import type { APIRoute } from 'astro';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLoginAttempt,
  verifyCsrfSubmission,
} from '../../../lib/authSecurity';
import { createDemoOAuthSession } from '../../../lib/authService';
import { sanitizeRedirectPath } from '../../../lib/authTypes';
import {
  buildSeedDemoAccount,
  issueDemoPurposeToken,
  readDemoAccount,
  verifyDemoCredentials,
  writeDemoAccount,
  writeDemoSession,
} from '../../../lib/demoAuthStore';
import { createSupabaseRequestClient, isSupabaseConfigured } from '../../../lib/supabase';

function json(status: number, body: Record<string, unknown>, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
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
    return json(403, { error: 'Security check failed. Please reload the page and try again.' });
  }

  const method = typeof payload.method === 'string' ? payload.method : 'password';
  const nextPath = sanitizeRedirectPath(
    typeof payload.next === 'string' ? payload.next : null,
    '/account',
  );
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const origin = new URL(request.url).origin;

  // 1. OAuth (Continue with Google)
  if (method === 'google') {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseRequestClient({ request, cookies });
      if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${origin}/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error || !data.url) {
        return json(400, { error: 'Google sign-in could not be started. Please try again.' });
      }
      return json(200, { ok: true, oauthUrl: data.url });
    }

    await createDemoOAuthSession(cookies, request);
    return json(200, {
      ok: true,
      mode: 'demo',
      redirectTo: nextPath,
    });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Please enter a valid email address.' });
  }

  // Rate limit check for password and magic-link attempts
  const rate = await checkLoginRateLimit(cookies, request, email);
  if (!rate.allowed) {
    return json(
      429,
      {
        error: `Too many sign-in attempts. Please wait ${Math.ceil(rate.retryAfterSec / 60)} minute(s) before trying again.`,
      },
      { 'Retry-After': String(rate.retryAfterSec) },
    );
  }

  // 2. Magic Link
  if (method === 'magic-link') {
    await recordFailedLoginAttempt(cookies, request, email);

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseRequestClient({ request, cookies });
      if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });
      await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${origin}/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      return json(200, {
        ok: true,
        message: 'If an account matches that email, a one-time sign-in link has been sent.',
      });
    }

    const stored = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());
    const targetAccountId =
      stored.email.toLowerCase() === email ? stored.id : 'demo-usr-unregistered';
    const token = await issueDemoPurposeToken('magic-link', targetAccountId, email, 20);
    return json(200, {
      ok: true,
      mode: 'demo',
      message: 'If an account matches that email, a one-time sign-in link has been sent.',
      demoMagicLink: `/api/auth/callback?demo_token=${encodeURIComponent(token)}&next=${encodeURIComponent(nextPath)}`,
    });
  }

  // 3. Email + Password
  const password = typeof payload.password === 'string' ? payload.password : '';
  if (!password) {
    return json(400, { error: 'Please enter your email and password.' });
  }

  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      await recordFailedLoginAttempt(cookies, request, email);
      return json(401, {
        error: 'Invalid email or password. Please check your details and try again.',
      });
    }
    clearLoginRateLimit(cookies, request, email);
    return json(200, { ok: true, redirectTo: nextPath });
  }

  const demoCheck = await verifyDemoCredentials(cookies, email, password);
  if (!demoCheck.ok) {
    const after = await recordFailedLoginAttempt(cookies, request, email);
    if (demoCheck.reason === 'unconfirmed') {
      return json(403, {
        error:
          'Please confirm your email address first using the inbox verification link before signing in.',
        unconfirmed: true,
      });
    }
    return json(401, {
      error:
        after.remaining > 0
          ? 'Invalid email or password. Please check your details and try again.'
          : 'Too many sign-in attempts. Please wait before trying again.',
    });
  }

  // Sync demo account cookie whenever empty or switching from another registered demo user
  const existingCookie = await readDemoAccount(cookies);
  if (!existingCookie || existingCookie.id !== demoCheck.account.id) {
    await writeDemoAccount(cookies, request, demoCheck.account);
  }
  await writeDemoSession(cookies, request, demoCheck.account, 'password');
  clearLoginRateLimit(cookies, request, email);

  return json(200, {
    ok: true,
    mode: 'demo',
    redirectTo: nextPath,
  });
};
