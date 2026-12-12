export const prerender = false;

import type { APIRoute } from 'astro';
import { sanitizeRedirectPath } from '../../../lib/authTypes';
import {
  buildSeedDemoAccount,
  readDemoAccount,
  verifyDemoPurposeToken,
  writeDemoAccount,
  writeDemoSession,
} from '../../../lib/demoAuthStore';
import { createSupabaseRequestClient, isSupabaseConfigured } from '../../../lib/supabase';

export const GET: APIRoute = async ({ url, request, cookies, redirect }) => {
  const nextPath = sanitizeRedirectPath(url.searchParams.get('next'), '/account');

  // Demo mode token verification / magic link handler
  const demoToken = url.searchParams.get('demo_token');
  if (demoToken && !isSupabaseConfigured()) {
    const verifyPayload = await verifyDemoPurposeToken(demoToken, 'verify-email');
    if (verifyPayload) {
      const account = await readDemoAccount(cookies);
      if (account && account.id === verifyPayload.accountId) {
        const confirmed = { ...account, emailConfirmed: true };
        await writeDemoAccount(cookies, request, confirmed);
        await writeDemoSession(cookies, request, confirmed, 'password');
        return redirect(nextPath, 302);
      }
      return redirect('/login?verified=1', 302);
    }

    const magicPayload = await verifyDemoPurposeToken(demoToken, 'magic-link');
    if (magicPayload) {
      const existing = (await readDemoAccount(cookies)) ?? (await buildSeedDemoAccount());
      const confirmed = {
        ...existing,
        emailConfirmed: true,
      };
      await writeDemoAccount(cookies, request, confirmed);
      await writeDemoSession(cookies, request, confirmed, 'magic-link');
      return redirect(nextPath, 302);
    }

    return redirect('/login?error=invalid_token', 302);
  }

  // Real Supabase PKCE callback
  const code = url.searchParams.get('code');
  if (code && isSupabaseConfigured()) {
    const supabase = createSupabaseRequestClient({ request, cookies });
    if (!supabase) return redirect('/login?error=config', 302);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return redirect('/login?error=oauth_failed', 302);
    }
    return redirect(nextPath, 302);
  }

  return redirect('/login', 302);
};
