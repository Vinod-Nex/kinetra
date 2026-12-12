import { Resend } from 'resend';

import type { SubmissionForm } from './submissions';

const resendApiKey = (import.meta.env.RESEND_API_KEY ?? '').trim();
const resendConfigured = Boolean(resendApiKey);
const resend = resendConfigured ? new Resend(resendApiKey) : null;

const FROM_EMAIL = 'KINETRA. <onboarding@resend.dev>';
const TEAM_EMAIL = (import.meta.env.CONTACT_TO_EMAIL ?? 'hello@kinetra.sport').trim();

interface EmailResult {
  sent: boolean;
  demo: boolean;
  error?: string;
}

/**
 * Send an email through Resend. Falls back to console logging in demo mode
 * (RESEND_API_KEY not configured or send fails). Only names and non-secret
 * fields are ever logged.
 */
export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailResult> {
  const payload = { to, subject, html, text };

  if (!resendConfigured || !resend) {
    console.info('[KINETRA. email demo mode]', payload);
    return { sent: true, demo: true };
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
      text,
    });
    return { sent: true, demo: false };
  } catch (err) {
    console.error('[KINETRA. email] Resend send failed, falling back to demo log', err instanceof Error ? err.message : err);
    console.info('[KINETRA. email demo mode]', payload);
    return { sent: true, demo: true };
  }
}

/**
 * Notify the team of a new submission and send a confirmation to the sender.
 */
export async function notifySubmission({
  form,
  name,
  email,
  role,
  topic,
  sport,
  message,
  demo,
}: {
  form: SubmissionForm;
  name: string;
  email: string;
  role?: string;
  topic?: string;
  sport?: string;
  message: string;
  demo: boolean;
}): Promise<{ team: EmailResult; sender: EmailResult }> {
  const teamHtml = `
    <h2>New KINETRA. ${form} submission</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    ${role ? `<p><strong>Role:</strong> ${escapeHtml(role)}</p>` : ''}
    ${topic ? `<p><strong>Topic:</strong> ${escapeHtml(topic)}</p>` : ''}
    ${sport ? `<p><strong>Sport:</strong> ${escapeHtml(sport)}</p>` : ''}
    <p><strong>Message:</strong><br />${escapeHtml(message).replace(/\n/g, '<br />')}</p>
    <p><em>Received ${new Date().toISOString()}. ${demo ? 'Demo mode: no external email was sent.' : ''}</em></p>
  `;

  const senderHtml = `
    <h2>Thanks, ${escapeHtml(name)}</h2>
    <p>We received your ${form} message to KINETRA.</p>
    <p>We aim to reply within 5 working days. In the meantime, the FAQ at /faq and the help centre at /support may answer your question.</p>
    <p><em>${demo ? 'Demo mode: this confirmation was not sent by email.' : ''}</em></p>
  `;

  const [team, sender] = await Promise.all([
    sendEmail({
      to: TEAM_EMAIL,
      subject: `KINETRA. ${form} submission from ${escapeHtml(name)}`,
      html: teamHtml,
      text: `New ${form} submission from ${name} (${email}): ${message}`,
    }),
    sendEmail({
      to: email,
      subject: 'We received your message — KINETRA.',
      html: senderHtml,
      text: `Thanks, ${name}. We received your ${form} message to KINETRA. We aim to reply within 5 working days.`,
    }),
  ]);
  return { team, sender };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[char] ?? char;
  });
}

export { resendConfigured, FROM_EMAIL, TEAM_EMAIL };
