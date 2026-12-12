export const prerender = false;

import type { APIRoute } from 'astro';
import { hashPassword, verifyCsrfSubmission } from '../../../lib/authSecurity';
import { evaluatePasswordStrength } from '../../../lib/authTypes';
import {
  buildSeedDemoAccount,
  readDemoAccount,
  verifyDemoPurposeToken,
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

  const newPassword = typeof payload.password === 'string' ? payload.password : '';
  const confirmPassword =
    typeof payload.confirmPassword === 'string' ? payload.confirmPassword : '';
  const token = typeof payload.token === 'string' ? payload.token.trim() : '';

  const strength = evaluatePasswordStrength(newPassword);
  if (!strength.checks.minLength || strength.score < 2) {
    return json(400, {
      error:
        'Password must be at least 8 characters and include at least two character types.',
    });
  }
  if (newPassword !== confirmPassword) {
    return json(400, { error: 'Passwords do not match.' });
  }

  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      return json(401, {
        error: 'Recovery session is missing or expired. Please request a new reset link.',
      });
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return json(400, {
        error: 'Could not update password. Your recovery link may have expired.',
      });
    }
    return json(200, { ok: true, mode: 'supabase' });
  }

  // Demo mode token verification
  if (!token) {
    return json(400, {
      error: 'Recovery token is missing or expired. Please request a new reset link.',
    });
  }
  const verified = await verifyDemoPurposeToken(token, 'reset-password');
  if (!verified) {
    return json(400, {
      error: 'Recovery token is invalid or expired. Please request a new reset link.',
    });
  }

  const stored = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());
  const nextPasswordHash = await hashPassword(newPassword);
  await writeDemoAccount(cookies, request, {
    ...stored,
    emailConfirmed: true,
    passwordHash: nextPasswordHash,
    sessionVersion: stored.sessionVersion + 1,
  });

  return json(200, { ok: true, mode: 'demo' });
};
