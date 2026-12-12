import { createBrowserClient, createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import { isHttpsRequest } from './authSecurity';

export function getSupabaseEnv(): { url: string; anonKey: string; configured: boolean } {
  const url = (import.meta.env.PUBLIC_SUPABASE_URL ?? '').trim();
  const anonKey = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv().configured;
}

/**
 * Creates a request-scoped Supabase SSR client backed by Astro httpOnly cookies.
 */
export function createSupabaseRequestClient({
  request,
  cookies,
  onHeaders,
}: {
  request: Request;
  cookies: AstroCookies;
  onHeaders?: (headers: Record<string, string>) => void;
}) {
  const { url, anonKey, configured } = getSupabaseEnv();
  if (!configured) return null;

  const secure = isHttpsRequest(request);

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        const cookieHeader = request.headers.get('cookie') ?? '';
        return parseCookieHeader(cookieHeader);
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value, options } of cookiesToSet) {
          cookies.set(name, value, {
            ...options,
            httpOnly: true,
            sameSite: 'lax',
            secure,
            path: options.path ?? '/',
          });
        }
        if (headers && onHeaders) {
          onHeaders(headers);
        }
      },
    },
  });
}

/**
 * Optional browser client helper for PKCE/recovery hash fallback when Supabase keys are configured.
 */
export function createSupabaseBrowserClient() {
  const { url, anonKey, configured } = getSupabaseEnv();
  if (!configured) return null;
  return createBrowserClient(url, anonKey);
}
