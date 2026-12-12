export const prerender = false;

import type { APIRoute } from 'astro';
import { verifyCsrfSubmission } from '../../../lib/authSecurity';
import {
  buildSeedDemoAccount,
  issueDemoPurposeToken,
  readDemoAccount,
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

const NEUTRAL_RESET_MESSAGE =
  'If an account exists for that email address, we have sent password reset instructions.';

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

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Please enter a valid email address.' });
  }

  const origin = new URL(request.url).origin;

  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (supabase) {
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/api/auth/callback?next=/reset-password`,
      });
    }
    return json(200, {
      ok: true,
      mode: 'supabase',
      message: NEUTRAL_RESET_MESSAGE,
    });
  }

  // Generate signed token neutrally without disclosing whether the email matches an account
  const stored = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());
  const accountId =
    stored.email.toLowerCase() === email ? stored.id : stored.id;
  const resetToken = await issueDemoPurposeToken('reset-password', accountId, email, 30);

  return json(200, {
    ok: true,
    mode: 'demo',
    message: NEUTRAL_RESET_MESSAGE,
    demoResetUrl: `/reset-password?token=${encodeURIComponent(resetToken)}`,
  });
};
