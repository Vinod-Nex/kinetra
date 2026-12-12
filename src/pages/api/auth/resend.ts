export const prerender = false;

import type { APIRoute } from 'astro';
import { verifyCsrfSubmission } from '../../../lib/authSecurity';
import { issueDemoPurposeToken, readDemoAccount } from '../../../lib/demoAuthStore';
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

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!email) {
    return json(400, { error: 'Missing email address.' });
  }

  const origin = new URL(request.url).origin;

  if (isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (!supabase) return json(500, { error: 'Auth configuration unavailable.' });
    await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${origin}/api/auth/callback?next=/account`,
      },
    });
    return json(200, {
      ok: true,
      message: 'If a pending account matches that address, a fresh confirmation email has been sent.',
    });
  }

  const stored = await readDemoAccount(cookies);
  const targetId = stored?.id ?? 'demo-pending';
  const token = await issueDemoPurposeToken('verify-email', targetId, email, 60);

  return json(200, {
    ok: true,
    mode: 'demo',
    message: 'If a pending account matches that address, a fresh confirmation link has been issued.',
    demoVerifyUrl: `/api/auth/callback?demo_token=${encodeURIComponent(token)}&next=/account`,
  });
};
