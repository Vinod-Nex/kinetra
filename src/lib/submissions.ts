import { createClient } from '@supabase/supabase-js';

export type SubmissionForm = 'pilot' | 'contact';

export interface SubmissionInput {
  form: SubmissionForm;
  name: string;
  email: string;
  role?: string;
  topic?: string;
  sport?: string;
  message: string;
  consent: boolean;
  ip: string;
  userAgent: string;
}

export interface SubmissionResult {
  ok: boolean;
  demo: boolean;
  id?: string;
  error?: string;
}

const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const RATE_LIMIT_MAX = 5; // submissions per window per IP

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): { limited: boolean; retryAfter?: number } {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { limited: false };
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    return { limited: true, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { limited: false };
}

function resetRateLimit(ip: string): void {
  ipBuckets.delete(ip);
}

export function checkRateLimit(ip: string): { limited: boolean; retryAfter?: number } {
  return isRateLimited(ip);
}

const supabaseUrl = (import.meta.env.PUBLIC_SUPABASE_URL ?? '').trim();
const supabaseAnon = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
const supabaseConfigured = Boolean(supabaseUrl && supabaseAnon);

const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnon)
  : null;

/**
 * Store a form submission. Falls back to console logging in demo mode
 * (Supabase not configured or insert fails). Never logs secrets.
 */
export async function storeSubmission(input: SubmissionInput): Promise<SubmissionResult> {
  const limited = isRateLimited(input.ip);
  if (limited.limited) {
    return { ok: false, demo: true, error: `Too many submissions. Try again in ${limited.retryAfter ?? 0} seconds.` };
  }

  const record = {
    form: input.form,
    name: input.name,
    email: input.email,
    role: input.role ?? null,
    topic: input.topic ?? null,
    sport: input.sport ?? null,
    message: input.message,
    consent: input.consent,
    ip: input.ip,
    user_agent: input.userAgent,
  };

  if (!supabaseConfigured || !supabase) {
    console.info('[KINETRA. submissions demo mode]', {
      form: input.form,
      name: input.name,
      email: input.email,
      receivedAt: new Date().toISOString(),
    });
    return { ok: true, demo: true };
  }

  try {
    const { data, error } = await supabase.from('submissions').insert(record).select('id').single();
    if (error) throw error;
    return { ok: true, demo: false, id: data?.id };
  } catch (err) {
    console.error('[KINETRA. submissions] Supabase insert failed, falling back to demo log', err instanceof Error ? err.message : err);
    console.info('[KINETRA. submissions demo mode]', record);
    return { ok: true, demo: true };
  }
}

export { resetRateLimit, supabaseConfigured };
