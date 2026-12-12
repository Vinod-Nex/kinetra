import { defineMiddleware } from 'astro:middleware';
import { ensureCsrfToken } from './lib/authSecurity';
import { resolveRequestSession } from './lib/authService';
import { sanitizeRedirectPath } from './lib/authTypes';

const PROTECTED_PREFIXES = ['/account', '/dashboard', '/order'];

function normalizePathname(rawPathname: string): string {
  let decoded = rawPathname;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    // Keep raw pathname if percent-encoding is malformed.
  }
  const collapsed = decoded.replace(/\/+/g, '/').replace(/\/+$/, '');
  return collapsed || '/';
}

function isProtectedPath(normalizedPath: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`),
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.isPrerendered) {
    return next();
  }

  const supabaseHeaders: Record<string, string> = {};
  context.locals.supabaseHeaders = supabaseHeaders;
  context.locals.csrfToken = ensureCsrfToken(context.cookies, context.request);

  const { authMode, user } = await resolveRequestSession({
    request: context.request,
    cookies: context.cookies,
    onSupabaseHeaders: (headers) => {
      Object.assign(supabaseHeaders, headers);
    },
  });

  context.locals.authMode = authMode;
  context.locals.user = user;

  const normalized = normalizePathname(context.url.pathname);
  if (isProtectedPath(normalized) && !user) {
    const returnTarget = sanitizeRedirectPath(`${context.url.pathname}${context.url.search}`, '/account');
    return context.redirect(`/login?next=${encodeURIComponent(returnTarget)}`, 302);
  }

  const response = await next();
  const headerEntries = Object.entries(supabaseHeaders);
  if (headerEntries.length > 0) {
    const cloned = new Response(response.body, response);
    for (const [key, value] of headerEntries) {
      cloned.headers.set(key, value);
    }
    return cloned;
  }

  return response;
});
