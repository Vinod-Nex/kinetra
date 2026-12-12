export const prerender = false;

import type { APIRoute } from 'astro';
import { Resend } from 'resend';

const RESEND_API_KEY = import.meta.env.RESEND_API_KEY;
const CONTACT_TO_EMAIL = import.meta.env.CONTACT_TO_EMAIL || 'hello@kinetra.sport';

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const email = body.email?.toString().trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: 'Invalid email address' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (resend) {
      await resend.emails.send({
        from: 'KINETRA Evidence <noreply@kinetra.sport>',
        to: [CONTACT_TO_EMAIL],
        subject: 'New Evidence Results Notification Request',
        html: `
          <p>New notification request for pilot results publication:</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
          <hr />
          <p style="color: #7d818a; font-size: 12px;">This email was sent from the KINETRA evidence notification form.</p>
        `,
      });

      // Also send confirmation to the user
      await resend.emails.send({
        from: 'KINETRA Evidence <noreply@kinetra.sport>',
        to: [email],
        subject: 'You\'ll be notified when KINETRA pilot results are published',
        html: `
          <h1>Thanks for your interest in KINETRA evidence</h1>
          <p>We'll send you a single email when the 2027 pilot results are published — including accuracy, comfort, and synchronization data with full methods and limitations.</p>
          <p>No marketing emails. Ever. Your email is used only for this one-time notification.</p>
          <p>— The KINETRA team</p>
          <hr />
          <p style="color: #7d818a; font-size: 12px;">KINETRA Student Start-up Project | hello@kinetra.sport</p>
        `,
      });
    } else {
      // Log to console in dev / when Resend not configured
      console.log('[Evidence Notify]', { email, timestamp: new Date().toISOString() });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Evidence notify error:', error);
    return new Response(JSON.stringify({ error: 'Failed to process request' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};