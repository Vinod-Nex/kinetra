import { defineAction } from 'astro:actions';
import { z } from 'zod';

import { storeSubmission, type SubmissionForm, type SubmissionInput, checkRateLimit } from '../lib/submissions';
import { notifySubmission } from '../lib/resend';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const isTurnstileConfigured = Boolean(
  (import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '').trim() && (import.meta.env.TURNSTILE_SECRET_KEY ?? '').trim(),
);

const HONEYPOT_FIELD = 'website';

async function verifyTurnstile(token: string | undefined, remoteIp: string | null): Promise<boolean> {
  if (!isTurnstileConfigured) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams();
    body.set('secret', (import.meta.env.TURNSTILE_SECRET_KEY ?? '').trim());
    body.set('response', token);
    if (remoteIp) body.set('remoteip', remoteIp);
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const json = (await res.json()) as { success?: boolean; ['error-codes']?: string[] };
    return Boolean(json.success);
  } catch {
    return false;
  }
}

const roleOptions = ['Athlete', 'Coach', 'Club or academy', 'University', 'Other'] as const;
const topicOptions = ['General', 'Pilot', 'Press', 'Partnership or distributor', 'Order support'] as const;

const baseSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100, 'Name is too long.'),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  message: z.string().trim().min(5, 'Message must be at least 5 characters.').max(2000, 'Message is too long.'),
  [HONEYPOT_FIELD]: z.string().optional().refine((v) => !v || v.trim() === '', 'Please leave this field empty.'),
  turnstileToken: z.string().optional(),
});

const pilotSchema = baseSchema.extend({
  role: z.enum(roleOptions, { invalid_type_error: 'Select a role.', required_error: 'Select a role.' }),
  sport: z.string().trim().min(1, 'Tell us your sport.').max(100),
  consent: z.boolean().refine((v) => v === true, { message: 'You must consent to us storing your details to contact you.' }),
});

const contactSchema = baseSchema.extend({
  topic: z.enum(topicOptions, { invalid_type_error: 'Select a topic.', required_error: 'Select a topic.' }),
});

function clientIp(ctx: { clientAddress: string | null }): string {
  return ctx.clientAddress ?? '0.0.0.0';
}

async function handleSubmission<K extends 'pilot' | 'contact'>(
  form: K,
  input: Record<string, unknown>,
  ctx: { clientAddress: string | null },
): Promise<{ ok: boolean; demo: boolean; id?: string; error?: string; retryAfter?: number }> {
  const ip = clientIp(ctx);
  const limit = checkRateLimit(ip);
  if (limit.limited) {
    return { ok: false, demo: true, error: limit.error ?? 'Too many requests. Try again later.', retryAfter: limit.retryAfter };
  }

  const verified = await verifyTurnstile(input.turnstileToken as string | undefined, ip);
  if (!verified && isTurnstileConfigured) {
    return { ok: false, demo: true, error: 'Security check failed. Please try again.' };
  }

  const submission: SubmissionInput = {
    form,
    name: String(input.name ?? '').trim(),
    email: String(input.email ?? '').trim(),
    role: form === 'pilot' ? (String(input.role ?? '').trim() || undefined) : undefined,
    topic: form === 'contact' ? (String(input.topic ?? '').trim() || undefined) : undefined,
    sport: form === 'pilot' ? (String(input.sport ?? '').trim() || undefined) : undefined,
    message: String(input.message ?? '').trim(),
    consent: Boolean(input.consent),
    ip,
    userAgent: 'astro-action',
  };

  const result = await storeSubmission(submission);
  if (!result.ok) return result;

  try {
    await notifySubmission({
      form,
      name: submission.name,
      email: submission.email,
      role: submission.role,
      topic: submission.topic,
      sport: submission.sport,
      message: submission.message,
      demo: result.demo,
    });
  } catch {
    // Email failure must not fail the submission; it is already stored/logged.
  }

  return { ok: true, demo: result.demo, id: result.id };
}

export const server = {
  pilotSignup: defineAction({
    accept: 'form',
    input: pilotSchema,
    handler: async (input, ctx) => {
      return handleSubmission('pilot', input, ctx);
    },
  }),

  contactMessage: defineAction({
    accept: 'form',
    input: contactSchema,
    handler: async (input, ctx) => {
      return handleSubmission('contact', input, ctx);
    },
  }),
};
